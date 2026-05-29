import { Injectable, Logger } from '@nestjs/common';
import { and, eq, lt, isNull, or } from 'drizzle-orm';
import { db } from '../db';
import { orders } from '../db/schema';
import { TrackingGateway } from '../tracking/tracking.gateway';
import { NotificationsService } from '../notifications/notifications.service';
import { WalletService } from '../wallet/wallet.service';
import { orderEvents, orderStatusHistory } from '../db/schema';

// Tiempo de espera para re-offer un pedido (45 minutos).
const REOFFER_THRESHOLD_MINUTES = 45;
const EXPIRATION_THRESHOLD_MINUTES = 60;

// Servicio para procesar los pedidos expirados.
@Injectable()
export class OrderExpirationService {
  private readonly logger = new Logger(OrderExpirationService.name);

  constructor(
    private readonly trackingGateway: TrackingGateway,
    private readonly notificationsService: NotificationsService,
    private readonly walletService: WalletService,
  ) {}

  // Procesa los pedidos expirados.
  async processExpiredOrders(): Promise<{ reoffered: number; expired: number }> {
    const now = new Date();
    const reofferThreshold = new Date(now.getTime() - REOFFER_THRESHOLD_MINUTES * 60 * 1000);
    const expirationThreshold = new Date(now.getTime() - EXPIRATION_THRESHOLD_MINUTES * 60 * 1000);

    const reoffered = await this.reofferStaleOrders(reofferThreshold);
    const expired = await this.expireStaleOrders(expirationThreshold);

    if (reoffered > 0 || expired > 0) {
      this.logger.log(`Expiration cron: reoffered=${reoffered}, expired=${expired}`);
    }

    return { reoffered, expired };
  }

  // Ofrecer pedidos por expirar a todos los repartidores.
  private async reofferStaleOrders(threshold: Date): Promise<number> {
    const staleOrders = await db
      .select({
        id: orders.id,
        publicId: orders.publicId,
        userId: orders.userId,
        reofferedAt: orders.reofferedAt,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(
        and(
          eq(orders.status, 'disponible'),
          lt(orders.createdAt, threshold),
          or(
            isNull(orders.reofferedAt),
            lt(orders.reofferedAt, orders.createdAt),
          ),
        ),
      );

    if (staleOrders.length === 0) {
      return 0;
    }

    this.logger.log(`Re-offering ${staleOrders.length} stale orders to all drivers`);

    for (const order of staleOrders) {
      await this.reofferOrderToAllDrivers(order.id);
    }

    return staleOrders.length;
  }

  // Ofrecer un pedido a todos los repartidores.
  private async reofferOrderToAllDrivers(orderId: number): Promise<void> {
    const now = new Date();

    await db
      .update(orders)
      .set({
        reofferedAt: now,
        updatedAt: now,
      })
      .where(eq(orders.id, orderId));

    await db.insert(orderEvents).values({
      orderId,
      evento: 'reoffered_to_all_drivers',
      estadoAnterior: 'disponible',
      estadoNuevo: 'disponible',
      userId: 'system',
    });

    this.trackingGateway.emitOrderBroadcast(orderId);

    const [order] = await db
      .select({ userId: orders.userId, publicId: orders.publicId })
      .from(orders)
      .where(eq(orders.id, orderId));

    if (order) {
      await this.notificationsService.notifyAllAdmins({
        type: 'order_reoffered',
        title: 'Orden re-ofertada',
        body: `La orden #${order.publicId} ha sido ofrecida a todos los repartidores tras 45 min sin aceptación`,
        data: { orderId },
      });
    }

    this.logger.log(`Order ${orderId} re-offered to all drivers`);
  }

  // Expirar pedidos por no tener repartidores.
  private async expireStaleOrders(threshold: Date): Promise<number> {
    const expiredOrders = await db
      .select({
        id: orders.id,
        publicId: orders.publicId,
        userId: orders.userId,
        status: orders.status,
      })
      .from(orders)
      .where(
        and(
          eq(orders.status, 'disponible'),
          lt(orders.createdAt, threshold),
        ),
      );

    if (expiredOrders.length === 0) {
      return 0;
    }

    this.logger.log(`Expiring ${expiredOrders.length} orders after 60 minutes without driver`);

    for (const order of expiredOrders) {
      await this.expireOrder(order.id, order.userId);
    }

    return expiredOrders.length;
  }

  // Expirar un pedido por no tener repartidores.
  private async expireOrder(orderId: number, userId: string): Promise<void> {
    const now = new Date();

    const [order] = await db
      .select({
        id: orders.id,
        status: orders.status,
        userId: orders.userId,
      })
      .from(orders)
      .where(eq(orders.id, orderId));

    if (!order || order.status !== 'disponible') {
      return;
    }

    // Actualizar el estado del pedido a "cancelado" en la base de datos.
    await db.transaction(async (tx) => {
      await tx
        .update(orders)
        .set({ status: 'cancelado', updatedAt: now })
        .where(eq(orders.id, orderId));

      // Registrar el cambio de estado en la tabla de historial de estados.
      await tx.insert(orderStatusHistory).values({
        orderId,
        fromStatus: order.status,
        toStatus: 'cancelado',
        changedByUserId: 'system',
      });

      // Registrar el evento de expiración.
      await tx.insert(orderEvents).values({
        orderId,
        evento: 'expired_no_driver',
        estadoAnterior: order.status,
        estadoNuevo: 'cancelado',
        userId: 'system',
      });

      // Reembolsar el costo del servicio.
      await this.walletService.refundCancellation(tx, orderId);
    });

    // Emitir un evento de cambio de estado en el gateway de tracking.
    this.trackingGateway.emitStateChange(orderId, {
      orderId,
      from: 'disponible',
      to: 'cancelado',
      userId: 'system',
      timestamp: now.toISOString(),
    });

    // Enviar notificaciones de push a los usuario.
    await this.notificationsService.sendPushNotification(
      userId,
      'Orden cancelada',
      `Tu orden #${orderId} ha sido cancelada automáticamente tras 60 minutos sin encontrar repartidor. Se ha reembolsado el costo del servicio.`,
      { orderId, type: 'order_expired' },
    );

    // Enviar notificaciones de push a los administradores.
    await this.notificationsService.notifyAllAdmins({
      type: 'order_expired',
      title: 'Orden expirada',
      body: `La orden #${orderId} fue cancelada automáticamente por no encontrar repartidor en 60 min`,
      data: { orderId },
    });

    this.logger.log(`Order ${orderId} expired and cancelled, user ${userId} refunded`);
  }
}
