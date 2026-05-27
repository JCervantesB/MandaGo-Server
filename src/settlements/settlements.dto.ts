import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

/**
 * Archivo: settlements.dto
 *
 * Propósito:
 * - Definir DTOs para conciliación mínima del pago del producto (Fase 10).
 *
 * Referencias:
 * - Fase 10: Pago del producto y conciliación
 */
export class CreateSettlementAdjustmentDto {
  /**
   * Monto del ajuste en MXN.
   *
   * Nota:
   * - Puede ser positivo o negativo (corrección, faltante, sobrante).
   */
  @IsNumber()
  amountMxn: number;

  /**
   * Razón del ajuste (obligatoria).
   */
  @IsString()
  @IsNotEmpty()
  reason: string;
}

export class ListSettlementRecordsDto {
  /**
   * Filtro por status de conciliación.
   */
  @IsString()
  @IsOptional()
  status?: 'pendiente' | 'conciliado';
}
