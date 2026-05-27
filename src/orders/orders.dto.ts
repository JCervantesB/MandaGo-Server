import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';

/**
 * DTOs del dominio de órdenes (envíos).
 *
 * Este archivo define el contrato de entrada HTTP para:
 * - Crear una orden (envío) desde la app operativa.
 *
 * Referencias:
 * - SPEC-004: Creación de Envíos por Cliente
 * - SPEC-022: Convenciones REST en NestJS
 */

export type PackageSize = 'chico' | 'mediano' | 'grande';
export type Priority = 'normal' | 'express' | 'urgente';
export type ProductType = 'sin_costo' | 'contra_entrega';
export type ProductPaymentMode =
  | 'sin_cobro'
  | 'prepago'
  | 'digital_previo'
  | 'cod';
export type OrderStatus =
  | 'creado'
  | 'disponible'
  | 'asignado'
  | 'aceptado'
  | 'en_recorrido'
  | 'recogido'
  | 'en_entrega'
  | 'entregado'
  | 'incidencia'
  | 'cancelado';
/**
 * Relación del receptor con el destinatario.
 *
 * Referencia: SPEC-010 RF-002.
 */
export type ReceiverRelation = 'cliente' | 'familiar' | 'vecino' | 'otro';

/**
 * Payload para crear una orden (envío).
 */
export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  originAddress: string;

  @IsNumber()
  originLat: number;

  @IsNumber()
  originLng: number;

  @IsString()
  @IsNotEmpty()
  destAddress: string;

  @IsNumber()
  destLat: number;

  @IsNumber()
  destLng: number;

  @IsString()
  @IsNotEmpty()
  destName: string;

  @IsString()
  @IsNotEmpty()
  destPhone: string;

  @IsString()
  @IsNotEmpty()
  packageDescription: string;

  @IsIn(['chico', 'mediano', 'grande'])
  packageSize: PackageSize;

  @IsString()
  @IsOptional()
  packageWeight?: string;

  @IsString()
  @IsOptional()
  packageDimensions?: string;

  @IsIn(['normal', 'express', 'urgente'])
  @IsOptional()
  priority?: Priority;

  @IsIn(['sin_costo', 'contra_entrega'])
  @IsOptional()
  productType?: ProductType;

  @ValidateIf((dto: CreateOrderDto) => dto.productType === 'contra_entrega')
  @IsNumber()
  productAmount?: number;

  /**
   * Modo de pago/cobro del producto (separado del costo del servicio).
   *
   * Nota:
   * - Para mantener compatibilidad, si no se envía este campo se deriva de `productType`:
   *   - `sin_costo` -> `sin_cobro`
   *   - `contra_entrega` -> `cod`
   *
   * Referencias:
   * - Fase 10: Pago del producto y conciliación
   * - SPEC-020: Gestión de Producto con Costo (COD)
   */
  @IsIn(['sin_cobro', 'prepago', 'digital_previo', 'cod'])
  @IsOptional()
  productPaymentMode?: ProductPaymentMode;

  /**
   * Monto del producto en MXN (si aplica).
   *
   * Regla:
   * - Requerido cuando `productPaymentMode` requiere monto (prepago/digital_previo/cod).
   *
   * Referencias:
   * - Fase 10
   * - SPEC-020 RF-001/RF-003
   */
  @ValidateIf(
    (dto: CreateOrderDto) =>
      dto.productPaymentMode === 'prepago' ||
      dto.productPaymentMode === 'digital_previo' ||
      dto.productPaymentMode === 'cod',
  )
  @IsNumber()
  productAmountMxn?: number;
}

/**
 * Payload para actualizar el estado de una orden (flujo del repartidor).
 */
export class UpdateOrderStatusDto {
  @IsIn([
    'aceptado',
    'en_recorrido',
    'recogido',
    'en_entrega',
    'incidencia',
    'cancelado',
  ])
  status: Exclude<OrderStatus, 'creado' | 'asignado' | 'entregado'>;
}

/**
 * Payload para confirmar entrega con evidencia.
 *
 * Reglas:
 * - `imageBase64` y `receiverName` son obligatorios.
 * - `imageBase64` puede venir como base64 puro o como Data URI.
 *
 * Referencias:
 * - SPEC-010: Evidencia de Entrega
 * - SPEC-025: Módulo de Archivos (Cloudinary)
 */
export class ConfirmDeliveryEvidenceDto {
  /**
   * Imagen en base64 o Data URI.
   */
  @IsString()
  @IsNotEmpty()
  imageBase64: string;

  /**
   * MIME type de la imagen (por ejemplo: image/jpeg, image/png).
   * Se usa para construir el Data URI cuando `imageBase64` no lo incluye.
   */
  @IsString()
  @IsOptional()
  imageMimeType?: string;

  /**
   * Nombre de quien recibe (obligatorio).
   */
  @IsString()
  @IsNotEmpty()
  receiverName: string;

  /**
   * Teléfono del receptor (opcional).
   */
  @IsString()
  @IsOptional()
  receiverPhone?: string;

  /**
   * Relación del receptor (opcional).
   */
  @IsIn(['cliente', 'familiar', 'vecino', 'otro'])
  @IsOptional()
  receiverRelation?: ReceiverRelation;

  /**
   * Notas adicionales (opcional).
   */
  @IsString()
  @IsOptional()
  notes?: string;

  /**
   * Imagen (base64 o Data URI) como evidencia de cobro del producto (solo si aplica).
   *
   * Referencias:
   * - Fase 10: Registrar evidencia de cobro
   */
  @IsString()
  @IsOptional()
  productCollectionEvidenceBase64?: string;

  /**
   * MIME type de la evidencia de cobro.
   */
  @IsString()
  @IsOptional()
  productCollectionEvidenceMimeType?: string;

  /**
   * Monto efectivamente cobrado al momento de la entrega (MXN).
   */
  @IsNumber()
  @IsOptional()
  productCollectedAmountMxn?: number;
}
