import {
  IsArray,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export const incidentCatalog = [
  { code: 'INC-001', title: 'Dirección inválida', description: 'No se encontró la dirección' },
  { code: 'INC-002', title: 'Cliente no disponible', description: 'No se localizó al destinatario' },
  { code: 'INC-003', title: 'Paquete dañado', description: 'El producto llegó dañado' },
  { code: 'INC-004', title: 'Paquete no coincide', description: 'El contenido no es lo solicitado' },
  { code: 'INC-005', title: 'Rechazo del cliente', description: 'El destinatario rechaza el paquete' },
  { code: 'INC-006', title: 'Pedido extraviado', description: 'El paquete no apareció' },
  { code: 'INC-007', title: 'Accidente', description: 'Incidente con el repartidor' },
  { code: 'INC-008', title: 'Vehículo falla', description: 'Problema mecánico' },
  { code: 'INC-009', title: 'Clima adverso', description: 'Clima adverso' },
  { code: 'INC-010', title: 'Otro', description: 'Otra incidencia' },
] as const;

export type IncidentCode = (typeof incidentCatalog)[number]['code'];

export class IncidentImageDto {
  @IsString()
  @IsNotEmpty()
  base64: string;

  @IsString()
  @IsOptional()
  mimeType?: string;
}

export class CreateIncidentDto {
  @IsNumber()
  orderId: number;

  @IsIn(incidentCatalog.map((i) => i.code))
  code: IncidentCode;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => IncidentImageDto)
  @IsOptional()
  images?: IncidentImageDto[];
}

export class ResolveIncidentDto {
  @IsString()
  @IsNotEmpty()
  resolutionNote: string;

  @IsIn(['en_recorrido', 'en_entrega', 'cancelado'])
  @IsOptional()
  orderStatus?: 'en_recorrido' | 'en_entrega' | 'cancelado';
}