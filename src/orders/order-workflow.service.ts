import { Injectable, ConflictException, NotFoundException, Logger } from '@nestjs/common';
import { and, count, desc, eq, inArray } from 'drizzle-orm';
import { db } from '../db';
import { assignments, orderEvents, orders, orderStatusHistory, driverProfiles } from '../db/schema';
import { TrackingGateway } from '../tracking/tracking.gateway';
import { DriverMatcherService } from './driver-matcher.service';
import { OrderOfferService } from './order-offer.service';
import { OrderStateMachine } from './order-state-machine';
import { WalletService } from '../wallet/wallet.service';

export type OrderStatus = 'creado' | 'disponible' | 'asignado' | 'aceptado' | 'en_recorrido' | 'recogido' | 'en_entrega' | 'entregado' | 'incidencia' | 'cancelado';

@Injectable()
export class OrderWorkflowService {
  private readonly stateMachine = new OrderStateMachine();
  private readonly logger = new Logger(OrderWorkflowService.name);

  constructor(
    private readonly trackingGateway: TrackingGateway,
    private readonly driverMatcher: DriverMatcherService,
    private readonly walletService: WalletService,
    private readonly orderOfferService: OrderOfferService,
  ) {}

  async cancelOrderByClient(orderId: number, userId: string) {
    const [order] = await db
      .select({
        id: orders.id,
        status: orders.status,
        userId: orders.userId,
        driverId: orders.driverId,
      })
      .from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.userId, userId)));

    if (!order) {
      throw new NotFoundException('Orden no encontrada');
    }

    const cancellableStatuses = ['creado', 'disponible'];
    if (!cancellableStatuses.includes(order.status)) {
      throw new ConflictException(
        'No se puede cancelar una orden que ya fue asignada a un repartidor',
      );
    }

    return db.transaction(async (dbTransaction) => {
      const now = new Date();

      await dbTransaction
        .update(orders)
        .set({ status: 'cancelado', updatedAt: now })
        .where(eq(orders.id, orderId));

      await dbTransaction.insert(orderStatusHistory).values({
        orderId,
        fromStatus: order.status,
        toStatus: 'cancelado',
        changedByUserId: userId,
      });

      await dbTransaction.insert(orderEvents).values({
        orderId,
        evento: 'cancelado_por_cliente',
        estadoAnterior: order.status,
        estadoNuevo: 'cancelado',
        userId,
      });

      this.trackingGateway.emitStateChange(orderId, {
        orderId,
        from: order.status,
        to: 'cancelado',
        userId,
        timestamp: now.toISOString(),
      });

      if (order.driverId) {
        await dbTransaction
          .update(driverProfiles)
          .set({ availability: 'disponible', updatedAt: now })
          .where(eq(driverProfiles.userId, order.driverId));
      }

      await this.walletService.refundCancellation(dbTransaction, orderId);

      const [updated] = await dbTransaction.select().from(orders).where(eq(orders.id, orderId));
      return updated;
    });
  }

  async publishOrder(orderId: number, userId: string) {
    const [order] = await db
      .select({
        id: orders.id,
        status: orders.status,
        userId: orders.userId,
        originLat: orders.originLat,
        originLng: orders.originLng,
        priority: orders.priority,
      })
      .from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.userId, userId)));

    if (!order) {
      throw new Error('Orden no encontrada');
    }

    if (order.status !== 'creado') {
      throw new Error('Solo se pueden publicar órdenes en estado creado');
    }

    const originLat = parseFloat(order.originLat ?? '0');
    const originLng = parseFloat(order.originLng ?? '0');

    const nearbyDrivers = await this.driverMatcher.findNearbyDrivers(originLat, originLng, (order.priority ?? 'normal') as 'normal' | 'express' | 'urgente');

    let preferredDriverId: string | null = null;
    let isProximityOffer = false;

    if (nearbyDrivers.length > 0) {
      preferredDriverId = nearbyDrivers[0].driverId;
      isProximityOffer = true;
    }

    const now = new Date();

    const [updated] = await db
      .update(orders)
      .set({
        status: 'disponible',
        updatedAt: now,
        preferredDriverId,
        offerExpiresAt: isProximityOffer ? this.driverMatcher.getOfferExpiration() : null,
      })
      .where(and(eq(orders.id, orderId), eq(orders.userId, userId)))
      .returning();

    await db.insert(orderEvents).values({
      orderId,
      evento: isProximityOffer ? 'publicado_proximity' : 'publicado',
      estadoAnterior: 'creado',
      estadoNuevo: 'disponible',
      userId,
    });

    if (isProximityOffer && preferredDriverId && nearbyDrivers[0]) {
      await this.orderOfferService.startProximityOffer(
        orderId,
        preferredDriverId,
        nearbyDrivers[0].distanceKm,
      );
    }

    return updated;
  }

  async unassignOrder(orderId: number, adminId: string) {
    const [order] = await db
      .select({
        id: orders.id,
        status: orders.status,
        driverId: orders.driverId,
        originLat: orders.originLat,
        originLng: orders.originLng,
        priority: orders.priority,
      })
      .from(orders)
      .where(eq(orders.id, orderId));

    if (!order) {
      throw new NotFoundException('Orden no encontrada');
    }

    const unassignableStatuses = ['asignado', 'aceptado', 'en_recorrido'];
    if (!unassignableStatuses.includes(order.status)) {
      throw new ConflictException(
        'Solo se puede desasignar una orden en estado asignado o aceptado',
      );
    }

    if (!order.driverId) {
      throw new ConflictException('La orden no tiene repartidor asignado');
    }

    const previousDriverId = order.driverId;

    const now = new Date();

    const nearbyDrivers = await this.driverMatcher.findNearbyDrivers(
      parseFloat(order.originLat ?? '0'),
      parseFloat(order.originLng ?? '0'),
      (order.priority ?? 'normal') as 'normal' | 'express' | 'urgente',
    );

    let preferredDriverId: string | null = null;
    let isProximityOffer = false;

    if (nearbyDrivers.length > 0) {
      const eligibleDriver = nearbyDrivers.find((d) => d.driverId !== previousDriverId);
      if (eligibleDriver) {
        preferredDriverId = eligibleDriver.driverId;
        isProximityOffer = true;
      }
    }

    const [updated] = await db
      .update(orders)
      .set({
        status: 'disponible',
        driverId: null,
        preferredDriverId,
        offerExpiresAt: isProximityOffer ? this.driverMatcher.getOfferExpiration() : null,
        updatedAt: now,
      })
      .where(eq(orders.id, orderId))
      .returning();

    await db.insert(orderEvents).values({
      orderId,
      evento: 'desasignado_por_admin',
      estadoAnterior: order.status,
      estadoNuevo: 'disponible',
      userId: adminId,
    });

    await db.insert(orderStatusHistory).values({
      orderId,
      fromStatus: order.status,
      toStatus: 'disponible',
      changedByUserId: adminId,
    });

    this.trackingGateway.emitStateChange(orderId, {
      orderId,
      from: order.status,
      to: 'disponible',
      userId: adminId,
      timestamp: now.toISOString(),
    });

    this.trackingGateway.emitToDriver(previousDriverId, 'order:unassigned', {
      orderId,
      reason: 'desasignado_por_admin',
      timestamp: now.toISOString(),
    });

    if (isProximityOffer && preferredDriverId && nearbyDrivers[0]) {
      const eligibleDriver = nearbyDrivers.find((d) => d.driverId !== previousDriverId);
      if (eligibleDriver) {
        await this.orderOfferService.startProximityOffer(
          orderId,
          preferredDriverId,
          eligibleDriver.distanceKm,
        );
      }
    } else {
      this.trackingGateway.emitOrderBroadcast(orderId);
    }

    return updated;
  }

  async abandonOrder(orderId: number, driverId: string) {
    this.logger.log(`abandonOrder: orderId=${orderId}, driverId=${driverId}`);

    const [order] = await db
      .select({
        id: orders.id,
        status: orders.status,
        driverId: orders.driverId,
        originLat: orders.originLat,
        originLng: orders.originLng,
        priority: orders.priority,
      })
      .from(orders)
      .where(eq(orders.id, orderId));

    if (!order) {
      throw new NotFoundException('Orden no encontrada');
    }

    if (order.driverId !== driverId) {
      throw new ConflictException('Esta orden no te pertenece');
    }

    const abandonableStatuses = ['asignado', 'aceptado'];
    if (!abandonableStatuses.includes(order.status)) {
      throw new ConflictException(
        'Solo puedes abandonar una orden antes de iniciar el recorrido',
      );
    }

    const now = new Date();

    const [updated] = await db
      .update(orders)
      .set({
        status: 'disponible',
        driverId: null,
        updatedAt: now,
      })
      .where(eq(orders.id, orderId))
      .returning();

    await db.insert(orderEvents).values({
      orderId,
      evento: 'abandoned_by_driver',
      estadoAnterior: order.status,
      estadoNuevo: 'disponible',
      userId: driverId,
    });

    await db.insert(orderStatusHistory).values({
      orderId,
      fromStatus: order.status,
      toStatus: 'disponible',
      changedByUserId: driverId,
    });

    this.trackingGateway.emitStateChange(orderId, {
      orderId,
      from: order.status,
      to: 'disponible',
      userId: driverId,
      timestamp: now.toISOString(),
    });

    const [existingAssignment] = await db
      .select({ id: assignments.id })
      .from(assignments)
      .where(eq(assignments.orderId, orderId));

    if (existingAssignment) {
      await db
        .update(assignments)
        .set({ status: 'cancelado', updatedAt: now })
        .where(eq(assignments.id, existingAssignment.id));
    }

    this.trackingGateway.emitOrderBroadcast(orderId);

    this.logger.log(`abandonOrder: Order ${orderId} abandoned by driver ${driverId}, credits NOT refunded`);

    return updated;
  }

  async claimOrder(orderId: number, driverId: string) {
    this.logger.log(`claimOrder: orderId=${orderId}, driverId=${driverId}`);

    return db.transaction(async (dbTransaction) => {
      const [order] = await dbTransaction
        .select({ id: orders.id, status: orders.status, driverId: orders.driverId, priority: orders.priority })
        .from(orders)
        .where(eq(orders.id, orderId))
        .for('update');

      if (!order) {
        throw new Error('Orden no encontrada');
      }

      if (order.status !== 'disponible') {
        throw new Error('Esta orden ya no está disponible');
      }

      const [activeOrders] = await dbTransaction
        .select({ count: count() })
        .from(orders)
        .where(
          and(
            eq(orders.driverId, driverId),
            inArray(orders.status, ['asignado', 'aceptado', 'en_recorrido', 'recogido', 'en_entrega'])
          )
        );

      const activeCount = activeOrders?.count ?? 0;

      if (order.priority === 'urgente' && activeCount > 0) {
        throw new Error('No puedes aceptar órdenes urgentes mientras tienes una orden activa');
      }

      if (activeCount >= 2) {
        throw new Error('Ya tienes el máximo de 2 órdenes activas');
      }

      const now = new Date();

      this.logger.log(`claimOrder: charging acceptance fee for driver ${driverId}`);

      const ACCEPTANCE_FEE_CREDITS = 5;
      await this.walletService.chargeAcceptanceFee(dbTransaction, {
        orderId,
        driverId,
        feeCredits: ACCEPTANCE_FEE_CREDITS,
      });

      await dbTransaction
        .update(orders)
        .set({ status: 'asignado', driverId, updatedAt: now })
        .where(eq(orders.id, orderId));

      const [existingAssignment] = await dbTransaction
        .select({ id: assignments.id })
        .from(assignments)
        .where(eq(assignments.orderId, orderId));

      if (existingAssignment) {
        await dbTransaction
          .update(assignments)
          .set({ status: 'asignado', driverId, updatedAt: now })
          .where(eq(assignments.id, existingAssignment.id));
      } else {
        await dbTransaction.insert(assignments).values({
          orderId,
          driverId,
          status: 'asignado',
          updatedAt: now,
        });
      }

      await dbTransaction.insert(orderStatusHistory).values({
        orderId,
        fromStatus: 'disponible',
        toStatus: 'asignado',
        changedByUserId: driverId,
      });

      await dbTransaction.insert(orderEvents).values({
        orderId,
        evento: 'repartidor_asignado',
        estadoAnterior: 'disponible',
        estadoNuevo: 'asignado',
        userId: driverId,
      });

      const [updated] = await dbTransaction
        .select()
        .from(orders)
        .where(eq(orders.id, orderId));

      this.trackingGateway.emitStateChange(orderId, {
        orderId,
        from: 'disponible',
        to: 'asignado',
        userId: driverId,
        timestamp: now.toISOString(),
      });

      this.orderOfferService.cancelOffer(orderId);

      return updated;
    });
  }

  async updateOrderStatusByDriver(
    orderId: number,
    driverId: string,
    toStatus: OrderStatus,
  ) {
    const [order] = await db
      .select({
        id: orders.id,
        status: orders.status,
        driverId: orders.driverId,
      })
      .from(orders)
      .where(eq(orders.id, orderId));

    if (!order || order.driverId !== driverId) {
      throw new Error('Orden no encontrada');
    }

    const fromStatus = order.status as OrderStatus;
    this.stateMachine.validateTransition(fromStatus, toStatus);

    const [assignment] = await db
      .select({ id: assignments.id, status: assignments.status })
      .from(assignments)
      .where(
        and(
          eq(assignments.orderId, orderId),
          eq(assignments.driverId, driverId),
        ),
      );

    if (!assignment) {
      throw new Error('La orden no tiene asignación activa');
    }

    return db.transaction(async (dbTransaction) => {
      await dbTransaction
        .update(orders)
        .set({ status: toStatus, updatedAt: new Date() })
        .where(eq(orders.id, orderId));

      await dbTransaction.insert(orderStatusHistory).values({
        orderId,
        fromStatus,
        toStatus,
        changedByUserId: driverId,
      });

      await dbTransaction.insert(orderEvents).values({
        orderId,
        evento: 'estado_actualizado',
        estadoAnterior: fromStatus,
        estadoNuevo: toStatus,
        userId: driverId,
      });

      this.trackingGateway.emitStateChange(orderId, {
        orderId,
        from: fromStatus,
        to: toStatus,
        userId: driverId,
        timestamp: new Date().toISOString(),
      });

      if (toStatus === 'cancelado') {
        await dbTransaction
          .update(assignments)
          .set({ status: 'cancelado', updatedAt: new Date() })
          .where(eq(assignments.id, assignment.id));
      }

      if (toStatus === 'cancelado') {
        await dbTransaction
          .update(driverProfiles)
          .set({ availability: 'disponible', updatedAt: new Date() })
          .where(eq(driverProfiles.userId, driverId));
      } else if (this.stateMachine.isActiveStatus(toStatus)) {
        await dbTransaction
          .update(driverProfiles)
          .set({ availability: 'ocupado', updatedAt: new Date() })
          .where(eq(driverProfiles.userId, driverId));
      }

      const [updated] = await dbTransaction
        .select()
        .from(orders)
        .where(eq(orders.id, orderId));
      return updated;
    });
  }

  async listActiveOrdersForDriver(driverId: string) {
    const activeStatuses = [
      'asignado',
      'aceptado',
      'en_recorrido',
      'recogido',
      'en_entrega',
      'incidencia',
    ];

    return db
      .select()
      .from(orders)
      .where(
        and(
          eq(orders.driverId, driverId),
          inArray(orders.status, activeStatuses as any),
        ),
      )
      .orderBy(desc(orders.createdAt));
  }

  async listOrdersPendingAcceptanceForDriver(driverId: string) {
    const rows = await db
      .select({ order: orders })
      .from(orders)
      .innerJoin(assignments, eq(assignments.orderId, orders.id))
      .where(
        and(
          eq(assignments.driverId, driverId),
          eq(assignments.status, 'asignado'),
          eq(orders.status, 'asignado'),
        ),
      )
      .orderBy(desc(orders.createdAt));

    return rows.map((r) => r.order);
  }

  async listAvailableOrdersForDriver() {
    return db
      .select()
      .from(orders)
      .where(eq(orders.status, 'disponible'))
      .orderBy(desc(orders.createdAt));
  }

  async listDeliveredOrdersForDriver(driverId: string, limit = 10) {
    return db
      .select({
        id: orders.id,
        publicId: orders.publicId,
        status: orders.status,
        priority: orders.priority,
        originAddress: orders.originAddress,
        originLat: orders.originLat,
        originLng: orders.originLng,
        destAddress: orders.destAddress,
        destLat: orders.destLat,
        destLng: orders.destLng,
        packageSize: orders.packageSize,
        packageDescription: orders.packageDescription,
        destName: orders.destName,
        destPhone: orders.destPhone,
        driverEarning: orders.driverEarning,
        deliveredAt: orders.deliveredAt,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(and(eq(orders.driverId, driverId), eq(orders.status, 'entregado')))
      .orderBy(desc(orders.deliveredAt))
      .limit(limit);
  }
}