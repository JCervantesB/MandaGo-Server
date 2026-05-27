import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../common/current-user.decorator';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import {
  MarkNotificationReadDto,
  RegisterPushTokenDto,
} from './notifications.dto';
import { NotificationsService } from './notifications.service';

/**
 * Archivo: notifications.controller
 *
 * Propósito:
 * - Exponer endpoints para notificaciones in-app y registro de tokens push.
 *
 * Referencias:
 * - SPEC-015: Notificaciones In-App
 * - SPEC-016: Push Notifications
 * - Fase 8: Notificaciones y jobs
 */
@Controller()
@UseGuards(RolesGuard)
@Roles('admin', 'cliente', 'repartidor')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  /**
   * Lista notificaciones in-app del usuario autenticado.
   */
  @Get('notifications')
  async list(@CurrentUser() userId: string) {
    return this.notificationsService.listForUser(userId);
  }

  /**
   * Marca una notificación como leída.
   */
  @Patch('notifications/:id')
  async markRead(
    @CurrentUser() userId: string,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: MarkNotificationReadDto,
  ) {
    if (dto.action !== 'read') {
      throw new BadRequestException('Acción inválida');
    }
    return this.notificationsService.markRead(userId, id);
  }

  /**
   * Registra un Expo Push Token para el usuario autenticado.
   *
   * Nota:
   * - La app móvil debe llamar este endpoint al iniciar sesión o al refrescar token.
   */
  @Post('push-tokens')
  async registerPushToken(
    @CurrentUser() userId: string,
    @Body() dto: RegisterPushTokenDto,
  ) {
    return this.notificationsService.registerPushToken({
      userId,
      token: dto.token,
      platform: dto.platform,
    });
  }
}
