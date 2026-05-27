import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

/**
 * DTOs del dominio de asignaciones (Fase 5).
 *
 * Este archivo define el contrato de entrada HTTP para:
 * - Asignación manual de órdenes a repartidores.
 * - Acciones del repartidor: aceptar / rechazar asignación.
 *
 * Referencias:
 * - AGENT_CHECKLIST Fase 5
 * - SPEC-003: roles y permisos (admin vs repartidor)
 */

export class CreateAssignmentDto {
  @IsInt()
  @Min(1)
  orderId: number;

  @IsString()
  @IsNotEmpty()
  driverId: string;
}

export class ListAssignmentsDto {
  @IsString()
  @IsOptional()
  driverId?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  orderId?: number;

  @IsString()
  @IsOptional()
  @IsIn(['asignado', 'aceptado', 'rechazado', 'cancelado'])
  @IsOptional()
  status?: 'asignado' | 'aceptado' | 'rechazado' | 'cancelado';
}
