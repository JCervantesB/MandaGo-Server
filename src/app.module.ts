import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { resolve } from 'path';
import { envSchema } from './config/env.schema';
import { HealthController } from './common/health.controller';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AuthMiddleware } from './common/auth.middleware';
import { ProfilesModule } from './profiles/profiles.module';
import { OrdersModule } from './orders/orders.module';
import { AssignmentsModule } from './assignments/assignments.module';
import { TrackingModule } from './tracking/tracking.module';
import { IncidentsModule } from './incidents/incidents.module';
import { NotificationsModule } from './notifications/notifications.module';
import { WalletModule } from './wallet/wallet.module';
import { SettlementsModule } from './settlements/settlements.module';
import { OnboardingModule } from './onboarding/onboarding.module';
import { EmailModule } from './email/email.module';
import { ConfigModule } from './config/config.module';
import { ChatModule } from './chat/chat.module';

/**
 * Archivo: AppModule
 *
 * Propósito:
 * - Componer los módulos principales del backend en NestJS.
 *
 * Responsabilidad dentro de la arquitectura:
 * - Registra configuración global (variables de entorno).
 * - Incluye módulos de dominio (auth, users, etc.).
 * - Declara controladores globales de utilería (healthcheck).
 * - Configura middlewares globales (sesión/auth) y rate limiting.
 *
 * Nota didáctica:
 * - AppModule debe mantener el mínimo de lógica posible: solo "ensambla" piezas.
 * - Esto evita un "god module" y mantiene el proyecto escalable.
 */

@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        resolve(process.cwd(), '.env'),
        resolve(process.cwd(), 'server', '.env'),
        resolve(__dirname, '..', '.env'),
        resolve(__dirname, '..', '..', '.env'),
      ],
      validate: (config) => {
        const result = envSchema.safeParse(config);
        if (!result.success) {
          throw new Error(
            `Configuración inválida: ${result.error.issues.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ')}`,
          );
        }
        return result.data;
      },
    }),
    ThrottlerModule.forRoot([
      {
        name: 'auth',
        ttl: 60000,
        limit: 50,
      },
      {
        name: 'default',
        ttl: 60000,
        limit: 500,
      },
    ]),
    AuthModule,
    UsersModule,
    ProfilesModule,
    OrdersModule,
    AssignmentsModule,
    TrackingModule,
    IncidentsModule,
    NotificationsModule,
    WalletModule,
    SettlementsModule,
    OnboardingModule,
    EmailModule,
    ConfigModule,
    ChatModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: 'APP_GUARD',
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  /**
   * Configura middlewares de Express dentro del pipeline de NestJS.
   *
   * @param consumer Utilidad de NestJS para aplicar middlewares por rutas.
   *
   * Nota didáctica:
   * - `AuthMiddleware` se aplica globalmente para que `req.session` exista
   *   en cualquier endpoint que requiera autenticación/autorización.
   */
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('*');
  }
}