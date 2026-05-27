import { Module } from '@nestjs/common';
import { TrackingModule } from '../tracking/tracking.module';
import { ChatModule } from '../chat/chat.module';
import { IncidentsController } from './incidents.controller';
import { IncidentsService } from './incidents.service';

/**
 * Archivo: incidents.module
 *
 * Propósito:
 * - Encapsular el dominio de incidencias en un módulo de NestJS.
 *
 * Responsabilidad dentro de la arquitectura:
 * - Registra controlador y servicio del dominio.
 * - Importa TrackingModule para reutilizar el gateway de WebSockets.
 * - Importa ChatModule para crear canales de chat cuando se crea una incidencia.
 *
 * Referencias:
 * - SPEC-007: Incidencias
 * - SPEC-014: WebSockets y Mensajería
 */
@Module({
  imports: [TrackingModule, ChatModule],
  controllers: [IncidentsController],
  providers: [IncidentsService],
  exports: [IncidentsService],
})
export class IncidentsModule {}
