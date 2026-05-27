import { IsIn, IsOptional, IsString } from 'class-validator';

/**
 * Archivo: wallet.dto
 *
 * Propósito:
 * - Definir DTOs del dominio Wallet (Fase 9).
 *
 * Referencias:
 * - SPEC-017: Wallet de Créditos
 */
export class WalletTopupDto {
  /**
   * Paquete de recarga permitido.
   *
   * Regla:
   * - Solo se permiten recargas de 100, 200 y 500 créditos.
   *
   * Referencia: SPEC-017 RF-001.
   */
  @IsIn([100, 200, 500])
  packageCredits: 100 | 200 | 500;

  /**
   * Identificador de la transacción en el proveedor de pago.
   *
   * Para pagos reales (Stripe, PayPal) viene del webhook/notificación.
   * Para compras ficticias (mock) se puede omitir y se genera localmente.
   *
   * Longitud máxima: 255 caracteres.
   */
  @IsOptional()
  @IsString()
  @IsIn(['stripe', 'paypal', 'mock'])
  provider?: 'stripe' | 'paypal' | 'mock';

  /**
   * ID de la transacción en el proveedor de pago.
   * Útil para debugging y conciliación.
   *
   * Si no se proporciona en una compra mock, se genera un UUID.
   */
  @IsOptional()
  @IsString()
  providerTransactionId?: string;
}
