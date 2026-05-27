import { Injectable } from '@nestjs/common';
import { auth } from './better-auth.instance';
import { db } from '../db';
import { user, customerProfiles, driverProfiles } from '../db/schema';
import { eq } from 'drizzle-orm';

/**
 * Servicio de autenticación que envuelve la instancia de better-auth.
 *
 * Expone los métodos de la API de better-auth para ser consumidos
 * desde controladores NestJS cuando sea necesario.
 */
@Injectable()
export class AuthService {

  // Retorna la instancia de better-auth configurada.
  getAuth() {
    return auth;
  }

  // Retorna el handler HTTP de better-auth para montarlo como middleware.
  getHandler() {
    return auth.handler;
  }

  // Retorna la API de better-auth para operaciones.
  getApi() {
    return auth.api;
  }

  /**
   * Obtiene la sesión del usuario incluyendo su rol desde la base de datos.
   * Esto asegura que el cliente reciba el rol correcto del admin.
   * @param headers - Headers de la petición incluyendo cookies de sesión
   * @returns Sesión con el campo role agregado
   */
  async getSessionWithRole(headers: Headers): Promise<unknown> {
    const session = await auth.api.getSession({ headers });
    if (!session?.user) {
      return session;
    }

    const userRecord = await db
      .select({ role: user.role })
      .from(user)
      .where(eq(user.id, session.user.id))
      .then((rows) => rows[0]);

    return {
      ...session,
      user: {
        ...session.user,
        role: userRecord?.role ?? 'cliente',
      },
    };
  }

  /**
   * Obtiene información del usuario actual.
   * @param headers - Headers de la petición incluyendo cookies de sesión
   * @returns Información del usuario actual
   */
  async getMe(headers: Headers): Promise<unknown> {
    const session = await auth.api.getSession({ headers });
    if (!session?.user) {
      return null;
    }

    const [userRecord] = await db
      .select()
      .from(user)
      .where(eq(user.id, session.user.id));

    if (!userRecord) {
      return null;
    }

    if (userRecord.role === 'cliente') {
      const [profile] = await db
        .select()
        .from(customerProfiles)
        .where(eq(customerProfiles.userId, userRecord.id));

      return {
        id: userRecord.id,
        email: userRecord.email,
        name: userRecord.name,
        phone: userRecord.phone,
        role: userRecord.role,
        status: userRecord.status,
        createdAt: userRecord.createdAt,
        customerProfile: profile ?? null,
      };
    }

    if (userRecord.role === 'repartidor') {
      const [profile] = await db
        .select()
        .from(driverProfiles)
        .where(eq(driverProfiles.userId, userRecord.id));

      return {
        id: userRecord.id,
        email: userRecord.email,
        name: userRecord.name,
        phone: userRecord.phone,
        role: userRecord.role,
        status: userRecord.status,
        createdAt: userRecord.createdAt,
        driverProfile: profile ?? null,
      };
    }

    return {
      id: userRecord.id,
      email: userRecord.email,
      name: userRecord.name,
      phone: userRecord.phone,
      role: userRecord.role,
      status: userRecord.status,
      createdAt: userRecord.createdAt,
    };
  }
}
