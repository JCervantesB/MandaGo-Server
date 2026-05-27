import { Injectable } from '@nestjs/common';
import { and, count, desc, eq, or, sql } from 'drizzle-orm';
import { db } from '../db';
import { user, customerProfiles, driverProfiles } from '../db/schema';

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface UserListItem {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  status: string;
  createdAt: Date;
}

export interface UserWithProfiles {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  role: string;
  status: string;
  createdAt: Date;
  customerProfile: {
    street: string | null;
    streetNumber: string | null;
    postalCode: string | null;
    colony: string | null;
    city: string | null;
    state: string | null;
    rfc: string | null;
    businessName: string | null;
  } | null;
  driverProfile: {
    street: string | null;
    streetNumber: string | null;
    postalCode: string | null;
    colony: string | null;
    city: string | null;
    state: string | null;
    vehicleType: string | null;
    ineUrl: string | null;
    driverLicenseUrl: string | null;
    vehiclePhotoUrl: string | null;
  } | null;
}

@Injectable()
export class UserQueryService {
  async findAll(role?: string) {
    if (role) {
      return db.select().from(user).where(eq(user.role, role as 'cliente' | 'repartidor' | 'admin'));
    }
    return db.select().from(user);
  }

  async findById(id: string) {
    const [foundUser] = await db.select().from(user).where(eq(user.id, id));
    return foundUser ?? null;
  }

  async findByEmail(email: string) {
    const [foundUser] = await db.select().from(user).where(eq(user.email, email));
    return foundUser ?? null;
  }

  async getClientDetails(id: string): Promise<UserWithProfiles | null> {
    const [foundUser] = await db.select().from(user).where(eq(user.id, id));
    if (!foundUser) return null;

    if (foundUser.role === 'cliente') {
      const [profile] = await db
        .select()
        .from(customerProfiles)
        .where(eq(customerProfiles.userId, id));

      return {
        ...foundUser,
        customerProfile: profile
          ? {
              street: profile.street,
              streetNumber: profile.streetNumber,
              postalCode: profile.postalCode,
              colony: profile.colony,
              city: profile.city,
              state: profile.state,
              rfc: profile.rfc,
              businessName: profile.businessName,
            }
          : null,
        driverProfile: null,
      };
    }

    if (foundUser.role === 'repartidor') {
      const [profile] = await db
        .select()
        .from(driverProfiles)
        .where(eq(driverProfiles.userId, id));

      return {
        ...foundUser,
        customerProfile: null,
        driverProfile: profile
          ? {
              street: profile.street,
              streetNumber: profile.streetNumber,
              postalCode: profile.postalCode,
              colony: profile.colony,
              city: profile.city,
              state: profile.state,
              vehicleType: profile.vehicleType,
              ineUrl: profile.ineUrl,
              driverLicenseUrl: profile.driverLicenseUrl,
              vehiclePhotoUrl: profile.vehiclePhotoUrl,
            }
          : null,
      };
    }

    return {
      ...foundUser,
      customerProfile: null,
      driverProfile: null,
    };
  }

  async getClientsPendingOnboarding(role?: string): Promise<UserListItem[]> {
    const roleFilter = role ?? 'cliente';
    const rows = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        status: user.status,
        createdAt: user.createdAt,
      })
      .from(user)
      .where(
        and(
          eq(user.role, roleFilter as 'cliente' | 'repartidor'),
          eq(user.status, 'pendiente_verificacion'),
        ),
      )
      .orderBy(user.createdAt);

    return rows;
  }

  async getClientsActive(role?: string): Promise<UserListItem[]> {
    const roleFilter = role ?? 'cliente';
    const rows = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        status: user.status,
        createdAt: user.createdAt,
      })
      .from(user)
      .where(
        and(
          eq(user.role, roleFilter as 'cliente' | 'repartidor'),
          eq(user.status, 'activo'),
        ),
      )
      .orderBy(user.createdAt);

    return rows;
  }

  async getClientsDisabled(role?: string): Promise<UserListItem[]> {
    const roleFilter = role ?? 'cliente';
    const rows = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        status: user.status,
        createdAt: user.createdAt,
      })
      .from(user)
      .where(
        and(
          eq(user.role, roleFilter as 'cliente' | 'repartidor'),
          eq(user.status, 'deshabilitado'),
        ),
      )
      .orderBy(user.createdAt);

    return rows;
  }

  async getClientsPendingOnboardingPaginated(page: number, limit: number, role?: string): Promise<PaginatedResult<UserListItem>> {
    const offset = (page - 1) * limit;
    const roleFilter = role ?? 'cliente';

    const [countResult] = await db
      .select({ count: count() })
      .from(user)
      .where(
        and(
          eq(user.role, roleFilter as 'cliente' | 'repartidor'),
          eq(user.status, 'pendiente_verificacion'),
        ),
      );

    const rows = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        status: user.status,
        createdAt: user.createdAt,
      })
      .from(user)
      .where(
        and(
          eq(user.role, roleFilter as 'cliente' | 'repartidor'),
          eq(user.status, 'pendiente_verificacion'),
        ),
      )
      .orderBy(user.createdAt)
      .limit(limit)
      .offset(offset);

    return {
      data: rows,
      total: countResult.count,
      page,
      limit,
    };
  }

  async getClientsActivePaginated(page: number, limit: number, role?: string): Promise<PaginatedResult<UserListItem>> {
    const offset = (page - 1) * limit;
    const roleFilter = role ?? 'cliente';

    const [countResult] = await db
      .select({ count: count() })
      .from(user)
      .where(
        and(
          eq(user.role, roleFilter as 'cliente' | 'repartidor'),
          eq(user.status, 'activo'),
        ),
      );

    const rows = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        status: user.status,
        createdAt: user.createdAt,
      })
      .from(user)
      .where(
        and(
          eq(user.role, roleFilter as 'cliente' | 'repartidor'),
          eq(user.status, 'activo'),
        ),
      )
      .orderBy(user.createdAt)
      .limit(limit)
      .offset(offset);

    return {
      data: rows,
      total: countResult.count,
      page,
      limit,
    };
  }

  async getClientsDisabledPaginated(page: number, limit: number, role?: string): Promise<PaginatedResult<UserListItem>> {
    const offset = (page - 1) * limit;
    const roleFilter = role ?? 'cliente';

    const [countResult] = await db
      .select({ count: count() })
      .from(user)
      .where(
        and(
          eq(user.role, roleFilter as 'cliente' | 'repartidor'),
          eq(user.status, 'deshabilitado'),
        ),
      );

    const rows = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        status: user.status,
        createdAt: user.createdAt,
      })
      .from(user)
      .where(
        and(
          eq(user.role, roleFilter as 'cliente' | 'repartidor'),
          eq(user.status, 'deshabilitado'),
        ),
      )
      .orderBy(user.createdAt)
      .limit(limit)
      .offset(offset);

    return {
      data: rows,
      total: countResult.count,
      page,
      limit,
    };
  }
}