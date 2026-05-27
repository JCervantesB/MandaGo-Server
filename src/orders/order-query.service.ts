import { Injectable } from '@nestjs/common';
import { and, count, desc, eq, inArray } from 'drizzle-orm';
import { db } from '../db';
import {
  driverLocations,
  driverProfiles,
  orderEvents,
  orders,
} from '../db/schema';

export interface OrderListItem {
  id: number;
  publicId: string;
  status: string;
  priority: string | null;
  createdAt: Date;
  originAddress: string | null;
  destAddress: string | null;
  packageSize: string | null;
  hasEvidence: boolean;
}

export interface OrderDetail {
  id: number;
  publicId: string;
  userId: string;
  status: string;
  priority: string | null;
  createdAt: Date;
  updatedAt: Date;
  originAddress: string | null;
  originLat: string | null;
  originLng: string | null;
  destAddress: string | null;
  destLat: string | null;
  destLng: string | null;
  destName: string | null;
  destPhone: string | null;
  packageDescription: string | null;
  packageSize: string | null;
  packageWeight: string | null;
  packageDimensions: string | null;
  productoMonto: string | null;
  productoEstado: string | null;
  productAmountMxn: number | null;
  productPaymentMode: string | null;
  productCollectionStatus: string | null;
  settlementStatus: string | null;
  deliveryEvidenceUrl: string | null;
  deliveryReceiverName: string | null;
  deliveryReceiverPhone: string | null;
  deliveryReceiverRelation: string | null;
  deliveryNotes: string | null;
  deliveredAt: Date | null;
  events: OrderEvent[];
  lastDriverLocation?: { lat: number; lng: number } | null;
}

export interface OrderEvent {
  id: number;
  type: string;
  createdAt: Date;
  driverId: string | null;
  driverName: string | null;
}

@Injectable()
export class OrderQueryService {
  async findAllByUser(
    userId: string,
    page: number = 1,
    limit: number = 20,
    statusFilter?: string,
  ): Promise<{ orders: OrderListItem[]; total: number }> {
    const offset = (page - 1) * limit;

    let baseWhere = eq(orders.userId, userId);
    if (statusFilter) {
      const statuses = statusFilter.split(',');
      baseWhere = and(eq(orders.userId, userId), inArray(orders.status, statuses as any[])) as any;
    }

    const [countResult] = await db
      .select({ count: count() })
      .from(orders)
      .where(baseWhere);

    const rows = await db
      .select({
        id: orders.id,
        publicId: orders.publicId,
        status: orders.status,
        priority: orders.priority,
        createdAt: orders.createdAt,
        originAddress: orders.originAddress,
        destAddress: orders.destAddress,
        packageSize: orders.packageSize,
      })
      .from(orders)
      .where(baseWhere)
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset);

    return {
      orders: rows.map((row) => ({
        id: row.id,
        publicId: row.publicId,
        status: row.status,
        priority: row.priority ?? 'normal',
        createdAt: row.createdAt,
        originAddress: row.originAddress ?? '',
        destAddress: row.destAddress ?? '',
        packageSize: row.packageSize,
        hasEvidence: false,
      })),
      total: countResult.count,
    };
  }

  async findById(id: number): Promise<OrderDetail | null> {
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, id));

    if (!order) return null;

    const events = await db
      .select({
        id: orderEvents.id,
        evento: orderEvents.evento,
        createdAt: orderEvents.createdAt,
        userId: orderEvents.userId,
      })
      .from(orderEvents)
      .where(eq(orderEvents.orderId, id))
      .orderBy(orderEvents.createdAt);

    let lastDriverLocation: { lat: number; lng: number } | null = null;

    if (order.driverId) {
      const [latestLocation] = await db
        .select({
          lat: driverLocations.lat,
          lng: driverLocations.lng,
        })
        .from(driverLocations)
        .where(eq(driverLocations.driverId, order.driverId))
        .orderBy(desc(driverLocations.createdAt))
        .limit(1);

      if (latestLocation) {
        lastDriverLocation = {
          lat: parseFloat(latestLocation.lat),
          lng: parseFloat(latestLocation.lng),
        };
      }
    }

    return {
      ...order,
      events: events.map((e) => ({
        id: e.id,
        type: e.evento,
        createdAt: e.createdAt,
        driverId: e.userId,
        driverName: null,
      })),
      lastDriverLocation,
    } as OrderDetail;
  }

  async findByPublicId(publicId: string): Promise<OrderDetail | null> {
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.publicId, publicId));

    if (!order) return null;

    const events = await db
      .select({
        id: orderEvents.id,
        evento: orderEvents.evento,
        createdAt: orderEvents.createdAt,
        userId: orderEvents.userId,
      })
      .from(orderEvents)
      .where(eq(orderEvents.orderId, order.id))
      .orderBy(orderEvents.createdAt);

    return {
      ...order,
      events: events.map((e) => ({
        id: e.id,
        type: e.evento,
        createdAt: e.createdAt,
        driverId: e.userId,
        driverName: null,
      })),
    } as OrderDetail;
  }

  async findActiveOrderByUser(userId: string): Promise<OrderListItem | null> {
    const activeStatuses = [
      'creado',
      'asignado',
      'aceptado',
      'en_recorrido',
      'recogido',
      'en_entrega',
    ];

    const rows = await db
      .select({
        id: orders.id,
        publicId: orders.publicId,
        status: orders.status,
        priority: orders.priority,
        createdAt: orders.createdAt,
        originAddress: orders.originAddress,
        destAddress: orders.destAddress,
        packageSize: orders.packageSize,
      })
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt))
      .limit(1);

    if (!rows[0]) return null;

    const order = rows[0];
    if (!activeStatuses.includes(order.status)) return null;

    return {
      id: order.id,
      publicId: order.publicId,
      status: order.status,
      priority: order.priority ?? 'normal',
      createdAt: order.createdAt,
      originAddress: order.originAddress ?? '',
      destAddress: order.destAddress ?? '',
      packageSize: order.packageSize,
      hasEvidence: false,
    };
  }

  async getDriverActiveOrders(driverId: string): Promise<OrderListItem[]> {
    const activeStatuses = [
      'asignado',
      'aceptado',
      'en_recorrido',
      'recogido',
      'en_entrega',
    ];

    const rows = await db
      .select({
        id: orders.id,
        publicId: orders.publicId,
        status: orders.status,
        priority: orders.priority,
        createdAt: orders.createdAt,
        originAddress: orders.originAddress,
        destAddress: orders.destAddress,
        packageSize: orders.packageSize,
      })
      .from(orders)
      .where(
        and(
          eq(orders.driverId, driverId),
          inArray(orders.status, activeStatuses as any),
        ),
      )
      .orderBy(desc(orders.createdAt));

    return rows.map((row) => ({
      id: row.id,
      publicId: row.publicId,
      status: row.status,
      priority: row.priority ?? 'normal',
      createdAt: row.createdAt,
      originAddress: row.originAddress ?? '',
      destAddress: row.destAddress ?? '',
      packageSize: row.packageSize,
      hasEvidence: false,
    }));
  }

  async getOrderWithDriver(orderId: number) {
    const [order] = await db
      .select({
        id: orders.id,
        publicId: orders.publicId,
        status: orders.status,
        driverId: orders.driverId,
        userId: orders.userId,
        originAddress: orders.originAddress,
        destAddress: orders.destAddress,
      })
      .from(orders)
      .where(eq(orders.id, orderId));

    if (!order || !order.driverId) return null;

    const [driver] = await db
      .select({
        id: driverProfiles.id,
        name: driverProfiles.street,
        phone: driverProfiles.colony,
        photoUrl: driverProfiles.vehiclePhotoUrl,
      })
      .from(driverProfiles)
      .where(eq(driverProfiles.userId, order.driverId));

    return driver ? { order, driver } : null;
  }

  async getDriverStats(driverId: string) {
    const [result] = await db
      .select({
        total: count(),
      })
      .from(orders)
      .where(eq(orders.driverId, driverId));

    const completedRows = await db
      .select({ count: count() })
      .from(orders)
      .where(
        and(
          eq(orders.driverId, driverId),
          eq(orders.status, 'entregado'),
        ),
      );

    return {
      total: result?.total ?? 0,
      completed: completedRows[0]?.count ?? 0,
    };
  }

  async findPendingSettlements(page: number = 1, limit: number = 20) {
    const offset = (page - 1) * limit;

    const rows = await db
      .select({
        id: orders.id,
        publicId: orders.publicId,
        status: orders.status,
        createdAt: orders.createdAt,
        settlementStatus: orders.settlementStatus,
        productAmountMxn: orders.productAmountMxn,
        destName: orders.destName,
        driverId: orders.driverId,
      })
      .from(orders)
      .where(eq(orders.settlementStatus, 'pendiente'))
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset);

    return rows;
  }

  async findByDriverAndStatus(
    driverId: string,
    statuses: string[],
    limit: number = 10,
  ) {
    const rows = await db
      .select({
        id: orders.id,
        publicId: orders.publicId,
        status: orders.status,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(
        and(
          eq(orders.driverId, driverId),
          inArray(orders.status, statuses as any),
        ),
      )
      .orderBy(desc(orders.createdAt))
      .limit(limit);

    return rows;
  }
}