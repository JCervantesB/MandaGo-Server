import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, eq, inArray, notInArray } from 'drizzle-orm';
import type { SQL } from 'drizzle-orm';
import { db } from '../db';
import {
  assignments,
  driverProfiles,
  orderEvents,
  orders,
  orderStatusHistory,
  user,
} from '../db/schema';
import type { CreateAssignmentDto } from './assignments.dto';
import { TrackingGateway } from '../tracking/tracking.gateway';
import { WalletService } from '../wallet/wallet.service';

/**
 * Servicio de asignaciones (Fase 5).
 *
 * Responsabilidades:
 * - Asignar manualmente una orden a un repartidor (admin).
 * - Permitir al repartidor aceptar o rechazar la asignación.
 * - Mantener consistencia con el estado de la orden y su historial.
 * - Bloquear doble asignación activa por repartidor.
 */
@Injectable()
export class AssignmentsService {
  constructor(
    private readonly trackingGateway: TrackingGateway,
    private readonly walletService: WalletService,
  ) {}
  private readonly activeOrderStatuses = [
    'asignado',
    'aceptado',
    'en_recorrido',
    'recogido',
    'en_entrega',
  ] as const;

  /**
   * Verifica si un repartidor ya tiene una orden activa.
   *
   * @param driverId ID del repartidor.
   * @param exceptOrderId Opcional: excluir una orden (para aceptar la misma asignación).
   * @returns `true` si tiene una orden activa.
   */
  async driverHasActiveOrder(driverId: string, exceptOrderId?: number) {
    const conditions = [
      eq(orders.driverId, driverId),
      inArray(orders.status, [...this.activeOrderStatuses]),
    ];
    if (typeof exceptOrderId === 'number') {
      conditions.push(notInArray(orders.id, [exceptOrderId]));
    }

    const [found] = await db
      .select({ id: orders.id })
      .from(orders)
      .where(and(...conditions));

    return Boolean(found);
  }

  /**
   * Asignación manual (admin):
   * - Crea registro en `assignments`.
   * - Actualiza la orden (`driverId` + status = `asignado`).
   * - Registra `order_status_history` y `order_events`.
   *
   * @param dto Datos de asignación.
   * @param assignedByUserId ID del admin que asigna.
   * @returns Asignación creada.
   */
  async assignOrder(dto: CreateAssignmentDto, assignedByUserId: string) {
    const [order] = await db
      .select({ id: orders.id, status: orders.status })
      .from(orders)
      .where(eq(orders.id, dto.orderId));
    if (!order) {
      throw new NotFoundException('Orden no encontrada');
    }
    if (order.status !== 'disponible') {
      throw new ConflictException(
        'La orden no está disponible para asignación',
      );
    }

    const [driver] = await db
      .select({ id: user.id, role: user.role })
      .from(user)
      .where(eq(user.id, dto.driverId));
    if (!driver) {
      throw new NotFoundException('Repartidor no encontrado');
    }
    if (driver.role !== 'repartidor') {
      throw new ConflictException('El usuario no es repartidor');
    }

    const hasActive = await this.driverHasActiveOrder(dto.driverId);
    if (hasActive) {
      throw new ConflictException('El repartidor ya tiene una orden activa');
    }
  }

  /**
   * Lista asignaciones (admin).
   *
   * @param filters Filtros opcionales.
   * @returns Lista de asignaciones.
   */
  async listAssignments(filters?: {
    driverId?: string;
    orderId?: number;
    status?: 'asignado' | 'aceptado' | 'rechazado' | 'cancelado';
  }) {
    const conditions: SQL[] = [];
    if (filters) {
      if (filters.driverId) {
        conditions.push(eq(assignments.driverId, filters.driverId));
      }
      if (typeof filters.orderId === 'number') {
        conditions.push(eq(assignments.orderId, filters.orderId));
      }
      if (filters.status) {
        conditions.push(eq(assignments.status, filters.status));
      }
    }
    if (conditions.length === 0) {
      return db.select().from(assignments);
    }

    return db
      .select()
      .from(assignments)
      .where(and(...conditions));
  }

  /**
   * Aceptar asignación (repartidor).
   *
   * @param orderId ID de la orden.
   * @param driverId ID del repartidor autenticado.
   * @returns Asignación actualizada.
   */
  async acceptAssignment(orderId: number, driverId: string) {
    const [assignment] = await db
      .select()
      .from(assignments)
      .where(
        and(
          eq(assignments.orderId, orderId),
          eq(assignments.driverId, driverId),
        ),
      );

    if (!assignment) {
      throw new NotFoundException('Asignación no encontrada');
    }
    if (assignment.status !== 'asignado') {
      throw new ConflictException(
        'La asignación no está disponible para aceptar',
      );
    }

    const hasActive = await this.driverHasActiveOrder(driverId, orderId);
    if (hasActive) {
      throw new ConflictException('El repartidor ya tiene una orden activa');
    }

    const [order] = await db
      .select({ id: orders.id, status: orders.status })
      .from(orders)
      .where(eq(orders.id, orderId));
    if (!order) {
      throw new NotFoundException('Orden no encontrada');
    }
    if (order.status !== 'asignado') {
      throw new ConflictException('La orden no está en estado asignado');
    }

    return db.transaction(async (dbTransaction) => {
      await this.walletService.chargeAcceptanceFee(dbTransaction, {
        orderId,
        driverId,
        feeCredits: 5,
      });

      const [updatedAssignment] = await dbTransaction
        .update(assignments)
        .set({ status: 'aceptado', updatedAt: new Date() })
        .where(eq(assignments.id, assignment.id))
        .returning();

      if (!updatedAssignment) {
        throw new ConflictException('No se pudo aceptar la asignación');
      }

      await dbTransaction
        .update(orders)
        .set({ status: 'aceptado', updatedAt: new Date() })
        .where(eq(orders.id, orderId));

      await dbTransaction.insert(orderStatusHistory).values({
        orderId,
        fromStatus: order.status,
        toStatus: 'aceptado',
        changedByUserId: driverId,
      });

      await dbTransaction.insert(orderEvents).values({
        orderId,
        evento: 'asignacion_aceptada',
        estadoAnterior: order.status,
        estadoNuevo: 'aceptado',
        userId: driverId,
      });

      await dbTransaction
        .update(driverProfiles)
        .set({ availability: 'ocupado', updatedAt: new Date() })
        .where(eq(driverProfiles.userId, driverId));

      this.trackingGateway.emitStateChange(orderId, {
        orderId,
        from: order.status,
        to: 'aceptado',
        userId: driverId,
        timestamp: new Date().toISOString(),
      });

      return updatedAssignment;
    });
  }

  /**
   * Rechazar asignación (repartidor).
   *
   * Comportamiento:
   * - Marca la asignación como `rechazado`.
   * - Regresa la orden a `creado` y elimina `driverId` para permitir re-asignación.
   * - Registra historial y evento.
   *
   * @param orderId ID de la orden.
   * @param driverId ID del repartidor autenticado.
   * @returns Asignación actualizada.
   */
  async rejectAssignment(orderId: number, driverId: string) {
    const [assignment] = await db
      .select()
      .from(assignments)
      .where(
        and(
          eq(assignments.orderId, orderId),
          eq(assignments.driverId, driverId),
        ),
      );

    if (!assignment) {
      throw new NotFoundException('Asignación no encontrada');
    }
    if (assignment.status !== 'asignado') {
      throw new ConflictException(
        'La asignación no está disponible para rechazar',
      );
    }

    const [order] = await db
      .select({ id: orders.id, status: orders.status })
      .from(orders)
      .where(eq(orders.id, orderId));
    if (!order) {
      throw new NotFoundException('Orden no encontrada');
    }
    if (order.status !== 'asignado') {
      throw new ConflictException('La orden no está en estado asignado');
    }

    return db.transaction(async (dbTransaction) => {
      const [updatedAssignment] = await dbTransaction
        .update(assignments)
        .set({ status: 'rechazado', updatedAt: new Date() })
        .where(eq(assignments.id, assignment.id))
        .returning();

      if (!updatedAssignment) {
        throw new ConflictException('No se pudo rechazar la asignación');
      }

      await dbTransaction
        .update(orders)
        .set({ driverId: null, status: 'creado', updatedAt: new Date() })
        .where(eq(orders.id, orderId));

      await dbTransaction.insert(orderStatusHistory).values({
        orderId,
        fromStatus: order.status,
        toStatus: 'creado',
        changedByUserId: driverId,
        note: 'rechazado_por_repartidor',
      });

      await dbTransaction.insert(orderEvents).values({
        orderId,
        evento: 'asignacion_rechazada',
        estadoAnterior: order.status,
        estadoNuevo: 'creado',
        userId: driverId,
      });

      this.trackingGateway.emitStateChange(orderId, {
        orderId,
        from: order.status,
        to: 'creado',
        userId: driverId,
        timestamp: new Date().toISOString(),
      });

      return updatedAssignment;
    });
  }
}
