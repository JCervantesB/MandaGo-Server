import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

/**
 * Archivo: AuthModule
 *
 * Propósito:
 * - Encapsular el dominio de autenticación en un módulo de NestJS.
 *
 * Responsabilidad dentro de la arquitectura:
 * - Declara el controlador HTTP que expone `/api/auth/*`.
 * - Provee `AuthService` para uso interno y para otros módulos que necesiten
 *   acceder a la API de Better Auth.
 *
 * Nota didáctica:
 * - NestJS favorece módulos pequeños con responsabilidades claras.
 * - Esto facilita escalar (p. ej. agregar OAuth) sin acoplar la lógica al AppModule.
 */

/**
 * Módulo de autenticación (SPEC-001).
 *
 * Proporciona el controlador y servicio de autenticación
 * usando better-auth como motor de auth.
 */
@Module({
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
