import { Module } from '@nestjs/common';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';

/**
 * Archivo: notifications.module
 *
 * Propósito:
 * - Encapsular notificaciones in-app y push en un módulo de NestJS.
 *
 * Responsabilidad dentro de la arquitectura:
 * - Expone endpoints para listar/marcar notificaciones y registrar tokens.
 * - Provee el servicio para crear notificaciones desde otros dominios.
 *
 * Referencias:
 * - Fase 8: Notificaciones y jobs
 */
@Module({
  imports: [],
  controllers: [NotificationsController],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
