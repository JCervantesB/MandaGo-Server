/**
 * Configuración de drizzle-kit para migraciones.
 *
 * Define la ruta del schema, el directorio de migraciones y la conexión a BD.
 */
import type { Config } from 'drizzle-kit';

export default {
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
} satisfies Config;
