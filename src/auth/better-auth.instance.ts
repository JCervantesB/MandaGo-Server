import { betterAuth } from 'better-auth/minimal';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from '../db';
import * as schema from '../db/schema';

export type BetterAuthInstance = ReturnType<typeof createAuthInstance>;

let authInstance: BetterAuthInstance | undefined;

function createAuthInstance() {
  const baseURL = process.env.BETTER_AUTH_URL ?? 'http://localhost:3000';

  const corsOrigin = process.env.CORS_ORIGIN ?? '';
  const envOrigins = corsOrigin
    .split(',')
    .map((o) => o.trim())
    .filter((o) => Boolean(o) && o !== '*');

  const trustedOrigins = Array.from(
    new Set([baseURL, 'exp://', ...envOrigins]),
  );

  return betterAuth({
    baseURL,
    secret: process.env.BETTER_AUTH_SECRET!,
    trustedOrigins,
    database: drizzleAdapter(db, { provider: 'pg', schema }),
    emailAndPassword: { enabled: true, requireEmailVerification: false },
    session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
    user: {
      additionalFields: {
        role: { type: 'string', required: false, defaultValue: 'cliente' },
        phone: { type: 'string', required: false },
        status: { type: 'string', required: false, defaultValue: 'pendiente_verificacion' },
      },
    },
  });
}

function getAuthInstance(): BetterAuthInstance {
  if (authInstance) return authInstance;

  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) {
    throw new Error('BETTER_AUTH_SECRET no está definido. Verifica el archivo .env');
  }

  authInstance = createAuthInstance();
  return authInstance;
}

export const auth = new Proxy({} as BetterAuthInstance, {
  get(_target, prop) {
    const realAuth = getAuthInstance();
    const value = Reflect.get(realAuth, prop) as unknown;
    if (typeof value === 'function') {
      return (value as (...args: unknown[]) => unknown).bind(realAuth) as unknown;
    }
    return value;
  },
});
