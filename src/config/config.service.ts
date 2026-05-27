import { Injectable } from '@nestjs/common';
import { db } from '../db';
import { serviceFees } from '../db/schema';
import { eq } from 'drizzle-orm';

export interface ServiceFeeRecord {
  id: number;
  priority: string;
  credits: number;
  operationFee: number;
  label: string;
}

/**
 * Configuración de servicios.
 * Propósito:
 * - Permite obtener y actualizar los precios de servicios.
 * - Cada servicio tiene una prioridad, créditos y una operación de costo.
 */
@Injectable()
export class ConfigService {
  async getServiceFees(): Promise<ServiceFeeRecord[]> {
    return db.select().from(serviceFees) as Promise<ServiceFeeRecord[]>;
  }

  async updateServiceFee(priority: string, credits: number, operationFee: number, _updatedByUserId: string): Promise<ServiceFeeRecord | null> {
    const [updated] = await db
      .update(serviceFees)
      .set({ credits, operationFee })
      .where(eq(serviceFees.priority, priority))
      .returning();
    return updated as ServiceFeeRecord | null;
  }

  async getServiceFeeByPriority(priority: string): Promise<{ credits: number; operationFee: number }> {
    const [fee] = await db
      .select({ credits: serviceFees.credits, operationFee: serviceFees.operationFee })
      .from(serviceFees)
      .where(eq(serviceFees.priority, priority));
    return fee ?? { credits: 5, operationFee: 5 };
  }
}