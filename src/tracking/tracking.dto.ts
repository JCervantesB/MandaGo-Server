import { IsInt, IsNotEmpty, IsNumber, IsOptional, Min } from 'class-validator';

/**
 * DTOs del módulo de tracking.
 *
 * Referencias:
 * - SPEC-011: Tracking y Ubicación en Tiempo Real
 * - SPEC-012: Actualización de Ubicación
 */

export class UpdateDriverLocationDto {
  @IsInt()
  @Min(1)
  @IsOptional()
  orderId?: number | null;

  @IsNumber()
  lat: number;

  @IsNumber()
  @IsOptional()
  lng?: number;

  @IsNumber()
  @IsOptional()
  accuracy?: number;
}

export class SubscribeOrderRoomDto {
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  orderId: number;
}
