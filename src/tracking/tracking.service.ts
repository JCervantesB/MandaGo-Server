import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { and, desc, eq } from 'drizzle-orm';
import { db } from '../db';
import { driverLocations, orderEvents, orders } from '../db/schema';
import type { UpdateDriverLocationDto } from './tracking.dto';
import { TrackingGateway } from './tracking.gateway';

/**
 * Servicio de tracking (Fase 6).
 *
 * Responsabilidades:
 * - Persistir ubicaciones enviadas por el repartidor.
 * - Emitir actualizaciones en tiempo real vía WebSockets.
 */
@Injectable()
export class TrackingService {
  private readonly logger = new Logger(TrackingService.name);

  constructor(private readonly trackingGateway: TrackingGateway) {}

  /**
   * Registra una actualización de ubicación del repartidor para una orden.
   *
   * Reglas mínimas:
   * - La orden debe existir.
   * - La orden debe estar asignada al repartidor autenticado.
   *
   * @param driverId ID del repartidor autenticado.
   * @param dto Payload de ubicación.
   */
  async updateLocation(driverId: string, dto: UpdateDriverLocationDto) {
    this.logger.log(`updateLocation called: driverId=${driverId}, orderId=${dto.orderId}`);

    if (dto.orderId != null) {
      return this.updateLocationForOrder(driverId, dto);
    }

    return this.updateGeneralLocation(driverId, dto);
  }

  // Registra una actualización de ubicación general del repartidor para una orden.
  // Reglas mínimas:
  // - La orden debe existir.
  // - El repartidor debe ser el asignado de la orden.
  private async updateLocationForOrder(driverId: string, dto: UpdateDriverLocationDto) {
    const [order] = await db
      .select({ id: orders.id, driverId: orders.driverId })
      .from(orders)
      .where(eq(orders.id, dto.orderId!));

    if (!order || order.driverId !== driverId) {
      this.logger.warn(`Order not found or driver mismatch: orderId=${dto.orderId}`);
      throw new NotFoundException('Orden no encontrada');
    }

    const [created] = await db
      .insert(driverLocations)
      .values({
        driverId,
        orderId: dto.orderId!,
        lat: String(dto.lat),
        lng: String(dto.lng),
        accuracy: typeof dto.accuracy === 'number' ? String(dto.accuracy) : null,
      })
      .returning();

    await db.insert(orderEvents).values({
      orderId: dto.orderId!,
      evento: 'location_update',
      estadoAnterior: null,
      estadoNuevo: `${dto.lat},${dto.lng}`,
      userId: driverId,
    });

    this.logger.log(`Emitting location_update for order: ${dto.orderId}`);
    this.trackingGateway.emitLocationUpdate(dto.orderId!, {
      driverId,
      orderId: dto.orderId!,
      lat: dto.lat,
      lng: dto.lng,
      accuracy: dto.accuracy,
      timestamp: new Date().toISOString(),
    });

    return created;
  }

  // Registra una actualización de ubicación general del repartidor.
  private async updateGeneralLocation(driverId: string, dto: UpdateDriverLocationDto) {
    const [created] = await db
      .insert(driverLocations)
      .values({
        driverId,
        orderId: null,
        lat: String(dto.lat),
        lng: String(dto.lng),
        accuracy: typeof dto.accuracy === 'number' ? String(dto.accuracy) : null,
      })
      .returning();

    this.trackingGateway.emitDriverLocationUpdate(driverId, dto.lat, dto.lng ?? 0);

    return created;
  }

  /**
   * Obtiene la última ubicación registrada del repartidor para una orden.
   */
  async getLatestLocation(orderId: number, driverId: string) {
    const [row] = await db
      .select()
      .from(driverLocations)
      .where(
        and(
          eq(driverLocations.orderId, orderId),
          eq(driverLocations.driverId, driverId),
        ),
      )
      .orderBy(desc(driverLocations.createdAt))
      .limit(1);

    return row ?? null;
  }
}
