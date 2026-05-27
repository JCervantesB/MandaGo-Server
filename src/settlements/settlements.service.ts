import { Injectable, NotFoundException } from '@nestjs/common';
import { desc, eq } from 'drizzle-orm';
import { db } from '../db';
import {
  orderEvents,
  orders,
  settlementAdjustments,
  settlementRecords,
} from '../db/schema';

/**
 * Servicio de conciliación (Fase 10).
 *
 * Responsabilidades:
 * - Listar registros pendientes de conciliación.
 * - Marcar una orden como conciliada (admin).
 * - Registrar ajustes manuales con razón.
 *
 * Nota:
 * - Este flujo se centra en el pago del producto (MXN), no en el costo del servicio (wallet de créditos).
 */
@Injectable()
export class SettlementsService {
  async listSettlementRecords(filters?: {
    status?: 'pendiente' | 'conciliado';
  }) {
    if (!filters?.status) {
      return db
        .select()
        .from(settlementRecords)
        .orderBy(desc(settlementRecords.updatedAt));
    }

    return db
      .select()
      .from(settlementRecords)
      .where(eq(settlementRecords.status, filters.status))
      .orderBy(desc(settlementRecords.updatedAt));
  }

  /**
   * Marcar una orden como conciliada (admin).
   */
  async settleOrder(orderId: number, adminId: string) {
    const now = new Date();

    return db.transaction(async (dbTransaction) => {
      const [record] = await dbTransaction
        .select({
          id: settlementRecords.id,
          status: settlementRecords.status,
        })
        .from(settlementRecords)
        .where(eq(settlementRecords.orderId, orderId));

      if (!record) {
        throw new NotFoundException('Registro de conciliación no encontrado');
      }

      await dbTransaction
        .update(settlementRecords)
        .set({
          status: 'conciliado',
          settledAt: now,
          settledByUserId: adminId,
          updatedAt: now,
        })
        .where(eq(settlementRecords.orderId, orderId));

      await dbTransaction
        .update(orders)
        .set({ settlementStatus: 'conciliado', updatedAt: now })
        .where(eq(orders.id, orderId));

      await dbTransaction.insert(orderEvents).values({
        orderId,
        evento: 'conciliacion_realizada',
        estadoAnterior: record.status,
        estadoNuevo: 'conciliado',
        userId: adminId,
      });

      const [updated] = await dbTransaction
        .select()
        .from(settlementRecords)
        .where(eq(settlementRecords.orderId, orderId));
      return updated ?? null;
    });
  }

  /**
   * Registrar un ajuste manual con razón.
   */
  async addAdjustment(
    orderId: number,
    adminId: string,
    input: { amountMxn: number; reason: string },
  ) {
    const now = new Date();

    return db.transaction(async (dbTransaction) => {
      const [record] = await dbTransaction
        .select({ id: settlementRecords.id })
        .from(settlementRecords)
        .where(eq(settlementRecords.orderId, orderId));

      if (!record) {
        throw new NotFoundException('Registro de conciliación no encontrado');
      }

      const [created] = await dbTransaction
        .insert(settlementAdjustments)
        .values({
          settlementRecordId: record.id,
          amountMxn: Math.trunc(input.amountMxn),
          reason: input.reason,
          createdByUserId: adminId,
        })
        .returning();

      await dbTransaction
        .update(settlementRecords)
        .set({ updatedAt: now })
        .where(eq(settlementRecords.id, record.id));

      return created ?? null;
    });
  }
}
