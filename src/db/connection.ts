/**
 * Archivo: connection (DB)
 *
 * Propósito:
 * - Inicializar la conexión a PostgreSQL y exponer una instancia de Drizzle.
 *
 * Responsabilidad dentro de la arquitectura:
 * - `Pool` (node-postgres) gestiona conexiones (pooling) de forma eficiente.
 * - `drizzle(pool)` crea una capa type-safe para queries SQL usando el schema.
 *
 * Nota didáctica:
 * - El pool evita abrir/cerrar conexiones por request.
 * - La variable `DATABASE_URL` se valida al arrancar (ver env.schema + AppModule).
 *
 */
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

type DrizzleDb = ReturnType<typeof drizzle>;

let pool: Pool | undefined;
let dbInstance: DrizzleDb | undefined;

function getDbInstance(): DrizzleDb {
  if (dbInstance) return dbInstance;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      'DATABASE_URL no está definido. Verifica que el archivo .env esté cargado y que la variable exista.',
    );
  }

  pool = new Pool({ connectionString });
  dbInstance = drizzle(pool);
  return dbInstance;
}

export const db = new Proxy({} as DrizzleDb, {
  get(_target, prop) {
    const realDb = getDbInstance();
    const value = Reflect.get(realDb, prop) as unknown;
    if (typeof value === 'function') {
      return (value as (...args: unknown[]) => unknown).bind(realDb) as unknown;
    }
    return value;
  },
});
