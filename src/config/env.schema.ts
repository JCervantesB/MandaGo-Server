import { z } from 'zod';

/**
 * Archivo: env.schema
 *
 * Propósito:
 * - Definir y validar el contrato de variables de entorno del backend.
 *
 * Responsabilidad dentro de la arquitectura:
 * - Se ejecuta durante el bootstrap (ver [app.module.ts](mandago/server/src/app.module.ts)).
 * - Si falta una variable o no cumple el formato, el servidor **no arranca**.
 *
 * Nota didáctica:
 * - “Fail fast”: es mejor fallar al iniciar que fallar en producción durante una operación crítica.
 * - También evita errores silenciosos (por ejemplo, un `DATABASE_URL` mal formado).
 */

/**
 * Esquema de validación de variables de entorno para MandaGo.
 * Valida todas las variables requeridas al iniciar la aplicación.
 */
export const envSchema = z.object({
  // Servidor
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),

  // Base de Datos
  DATABASE_URL: z.string().url(),

  // Auth (better-auth)
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url().default('http://localhost:3000'),

  // Archivos (UploadThing)
  UPLOADTHING_TOKEN: z.string().default('dev-token'),
  UPLOADTHING_SECRET: z.string().default('dev-secret'),
  UPLOADTHING_APP_ID: z.string().default('dev-app-id'),

  // Imágenes (Cloudinary)
  CLOUDINARY_CLOUD_NAME: z.string().default('dev-cloud'),
  CLOUDINARY_API_KEY: z.string().default('dev-key'),
  CLOUDINARY_API_SECRET: z.string().default('dev-secret'),

  // Mapas
  GEOAPIFY_API_KEY: z.string().default('dev-key'),
  // GEOAPIFY_ACCESS_TOKEN: z.string().default('dev-token'),

  // IA (OpenRouter)
  OPENROUTER_API_KEY: z.string().default('dev-key'),

  // Automatizaciones (n8n)
  N8N_WEBHOOK_URL: z.string().url().default('http://localhost:5678/webhook'),

  // Push (Expo)
  EXPO_ACCESS_TOKEN: z.string().default('dev-token'),

  // CORS
  CORS_ORIGIN: z.string().default('http://localhost:8081'),

  // JWT
  JWT_ACCESS_SECRET: z
    .string()
    .min(32)
    .default('dev-jwt-access-secret-change-in-production'),
  JWT_REFRESH_SECRET: z
    .string()
    .min(32)
    .default('dev-jwt-refresh-secret-change-in-production'),

  // Email (SMTP)
  EMAIL_SERVICE: z.string().default('smtp'),
  EMAIL_HOST: z.string().default('localhost'),
  EMAIL_PORT: z.coerce.number().default(587),
  EMAIL_AUTH_USER: z.string().default(''),
  EMAIL_AUTH_PASSWORD: z.string().default(''),
});

/**
 * Tipo TypeScript derivado del schema.
 *
 * Propósito didáctico:
 * - Permite tipar `ConfigService.get<Env['PORT']>('PORT')`, etc.
 */
export type Env = z.infer<typeof envSchema>;
