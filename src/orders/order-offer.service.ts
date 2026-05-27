import { Injectable, Logger } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { orders } from '../db/schema';
import { TrackingGateway } from '../tracking/tracking.gateway';
import { DriverMatcherService } from './driver-matcher.service';
import { NotificationsService } from '../notifications/notifications.service';

interface PendingOffer {
  orderId: number;
  preferredDriverId: string;
  expiresAt: Date;
  timer: NodeJS.Timeout;
  offeredBy?: 'proximity' | 'admin';
}

export interface AdminOfferData {
  orderId: number;
  driverId: string;
  driverName: string;
  distanceKm: number;
  expiresAt: Date;
}

@Injectable()
export class OrderOfferService {
  private readonly logger = new Logger(OrderOfferService.name);
  private readonly pendingOffers = new Map<number, PendingOffer>();

  constructor(
    private readonly trackingGateway: TrackingGateway,
    private readonly driverMatcher: DriverMatcherService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async startProximityOffer(
    orderId: number,
    preferredDriverId: string,
    distanceKm: number,
  ): Promise<void> {
    const expiresAt = this.driverMatcher.getOfferExpiration();

    this.logger.log(
      `Starting proximity offer: orderId=${orderId}, driver=${preferredDriverId}, expiresAt=${expiresAt.toISOString()}`,
    );

    const timer = setTimeout(async () => {
      await this.handleOfferTimeout(orderId);
    }, this.driverMatcher.getTimeoutMs());

    this.pendingOffers.set(orderId, {
      orderId,
      preferredDriverId,
      expiresAt,
      timer,
    });

    this.trackingGateway.emitOrderOffer(preferredDriverId, orderId, distanceKm, expiresAt);

    await this.notificationsService.sendPushNotification(
      preferredDriverId,
      'Nueva orden disponible',
      `Hay una orden cerca de ti (${distanceKm.toFixed(1)} km). Tienes 2 min para aceptarla.`,
      { orderId, type: 'order_offer' },
    );
  }

  async startAdminOffer(
    orderId: number,
    driverId: string,
    driverName: string,
    distanceKm: number,
  ): Promise<AdminOfferData> {
    const expiresAt = this.driverMatcher.getOfferExpiration();

    this.logger.log(
      `Starting admin offer: orderId=${orderId}, driver=${driverId}`,
    );

    const timer = setTimeout(async () => {
      await this.handleAdminOfferTimeout(orderId, driverId);
    }, this.driverMatcher.getTimeoutMs());

    this.pendingOffers.set(orderId, {
      orderId,
      preferredDriverId: driverId,
      expiresAt,
      timer,
      offeredBy: 'admin',
    });

    this.trackingGateway.emitOrderOffer(driverId, orderId, distanceKm, expiresAt);

    await this.notificationsService.sendPushNotification(
      driverId,
      'Orden ofrecida por admin',
      `Un administrador te ofrece una orden (${distanceKm.toFixed(1)} km). Tienes 2 min para aceptarla.`,
      { orderId, type: 'order_offer' },
    );

    return {
      orderId,
      driverId,
      driverName,
      distanceKm,
      expiresAt,
    };
  }

  private async handleAdminOfferTimeout(orderId: number, driverId: string): Promise<void> {
    const pending = this.pendingOffers.get(orderId);
    if (!pending || pending.offeredBy !== 'admin') return;

    this.pendingOffers.delete(orderId);

    const [order] = await db
      .select({ id: orders.id, status: orders.status })
      .from(orders)
      .where(eq(orders.id, orderId));

    if (!order) {
      this.logger.warn(`Order not found after admin offer timeout: orderId=${orderId}`);
      return;
    }

    if (order.status !== 'disponible') {
      this.logger.log(`Order ${orderId} no longer available after admin offer timeout (status=${order.status})`);
      return;
    }

    this.logger.log(`Admin offer expired for orderId=${orderId}, driver=${driverId}`);

    this.trackingGateway.emitOrderOfferExpired(orderId);

    await this.notificationsService.sendPushNotification(
      driverId,
      'Orden expirada',
      'La orden ofrecida por el admin ha expirado.',
      { orderId, type: 'order_expired' },
    );
  }

  cancelOffer(orderId: number): void {
    const pending = this.pendingOffers.get(orderId);
    if (pending) {
      clearTimeout(pending.timer);
      this.pendingOffers.delete(orderId);
      this.logger.log(`Cancelled pending offer: orderId=${orderId}`);
    }
  }

  private async handleOfferTimeout(orderId: number): Promise<void> {
    const pending = this.pendingOffers.get(orderId);
    if (!pending) {
      this.logger.warn(`No pending offer found for orderId=${orderId}`);
      return;
    }

    this.pendingOffers.delete(orderId);

    const [order] = await db
      .select({ id: orders.id, status: orders.status })
      .from(orders)
      .where(eq(orders.id, orderId));

    if (!order) {
      this.logger.warn(`Order not found after timeout: orderId=${orderId}`);
      return;
    }

    if (order.status !== 'disponible') {
      this.logger.log(`Order ${orderId} no longer available (status=${order.status}), skipping broadcast`);
      return;
    }

    this.logger.log(`Proximity offer expired for orderId=${orderId}, broadcasting to all drivers`);

    this.trackingGateway.emitOrderOfferExpired(orderId);

    this.trackingGateway.emitOrderBroadcast(orderId);

    await this.notificationsService.notifyAllAdmins({
      type: 'order_fallback_broadcast',
      title: 'Orden broadcast a todos',
      body: `La orden #${orderId} se ofreció a todos los repartidores tras vencer el timeout de 2 min`,
      data: { orderId },
    });
  }

  async acceptOrder(orderId: number, driverId: string): Promise<boolean> {
    const pending = this.pendingOffers.get(orderId);
    if (pending && pending.preferredDriverId === driverId) {
      this.cancelOffer(orderId);
      this.logger.log(`Order ${orderId} accepted by preferred driver ${driverId}`);
      return true;
    }
    return false;
  }

  getPendingOffer(orderId: number): PendingOffer | undefined {
    return this.pendingOffers.get(orderId);
  }
}