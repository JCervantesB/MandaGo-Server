import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

/**
 * Archivo: notifications.dto
 *
 * Propósito:
 * - Definir DTOs para notificaciones in-app y registro de tokens push.
 *
 * Referencias:
 * - SPEC-015: Notificaciones In-App
 * - SPEC-016: Push Notifications
 * - Fase 8: Notificaciones y jobs
 */

export class RegisterPushTokenDto {
  /**
   * Token Expo Push del dispositivo.
   */
  @IsString()
  @IsNotEmpty()
  token: string;

  /**
   * Plataforma del dispositivo (opcional).
   */
  @IsIn(['ios', 'android', 'web'])
  @IsOptional()
  platform?: 'ios' | 'android' | 'web';
}

export class MarkNotificationReadDto {
  /**
   * Marca como leída la notificación.
   *
   * Nota:
   * - El backend setea `readAt = now`.
   */
  @IsIn(['read'])
  action: 'read';
}
