import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { json, urlencoded } from 'express';
import { GlobalExceptionFilter } from './common/global-exception.filter';
import { AppModule } from './app.module';

/**
 * Archivo: main
 *
 * Propósito:
 * - Punto de entrada del backend (bootstrap).
 *
 * Responsabilidad dentro de la arquitectura:
 * - Crea la aplicación NestJS.
 * - Configura cross-cutting concerns:
 *   - CORS
 *   - Validación global
 *   - Filtro global de excepciones
 *   - Logging básico
 *
 * Nota didáctica:
 * - `reflect-metadata` es importante para que NestJS pueda usar decoradores y
 *   metadata (DI, pipes, validation). En algunos entornos/targets es requerido
 *   explícitamente para que el runtime tenga esa información.
 */

/**
 * Bootstrap de la aplicación MandaGo.
 * Configura CORS, validación global, filtro de excepciones y logger.
 *
 * @returns Promise<void>
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['log', 'error', 'warn', 'debug', 'verbose'],
  });

  const configService = app.get(ConfigService);
  app.use(json({ limit: '12mb' }));
  app.use(urlencoded({ extended: true, limit: '12mb' }));

  const corsOriginRaw = configService.get<string>('CORS_ORIGIN', '');
  const allowedCorsOrigins = corsOriginRaw
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableCors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedCorsOrigins.length === 0) return callback(null, true);
      if (allowedCorsOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Not allowed by CORS'), false);
    },
    credentials: true,
  });

  // Prefijo global de API para mantener rutas consistentes.
  app.setGlobalPrefix('api');

  // Validación global:
  // - `whitelist`: elimina campos desconocidos.
  // - `forbidNonWhitelisted`: rechaza payloads con campos extra.
  // - `transform`: convierte tipos (strings → numbers) cuando el DTO lo permite.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Filtro global de excepciones: estandariza el error JSON.
  app.useGlobalFilters(new GlobalExceptionFilter());

  const port = configService.get<number>('PORT', 3000);
  const host = configService.get<string>('HOST', '0.0.0.0');
  await app.listen(port, host);

  const logger = new Logger('Bootstrap');
  logger.log(`Servidor MandaGo iniciado en http://${host}:${port}/api`);
  logger.log(`Healthcheck: http://${host}:${port}/api/health`);
}

void bootstrap();
