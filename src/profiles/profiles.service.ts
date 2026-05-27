import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { driverProfiles, customerProfiles, user } from '../db/schema';
import type {
  CreateDriverProfileDto,
  CreateCustomerProfileDto,
  UpdateDriverProfileDto,
  UpdateCustomerProfileDto,
} from './profiles.dto';

/**
 * Archivo: ProfilesService
 *
 * Propósito:
 * - Encapsular operaciones de datos para `customer_profiles` y `driver_profiles`.
 *
 * Responsabilidad dentro de la arquitectura:
 * - Contiene toda la interacción con la base de datos (Drizzle ORM) para perfiles.
 * - Es consumido desde [ProfilesController](mandago/server/src/profiles/profiles.controller.ts).
 */
@Injectable()
export class ProfilesService {
  // Lista perfiles de clientes, con filtro opcional por `userId`.
  async listCustomerProfiles(userId?: string) {
    if (userId) {
      return db
        .select()
        .from(customerProfiles)
        .where(eq(customerProfiles.userId, userId));
    }
    return db.select().from(customerProfiles);
  }

  // Obtiene un perfil de cliente por id.
  async getCustomerProfileById(id: number) {
    const [profile] = await db
      .select()
      .from(customerProfiles)
      .where(eq(customerProfiles.id, id));
    if (!profile) {
      throw new NotFoundException('Customer profile no encontrado');
    }
    return profile;
  }


  // Crea un perfil de cliente asociado a un usuario.
  async createCustomerProfile(dto: CreateCustomerProfileDto) {
    const [targetUser] = await db
      .select({ id: user.id, role: user.role })
      .from(user)
      .where(eq(user.id, dto.userId));
    if (!targetUser) {
      throw new NotFoundException('Usuario no encontrado');
    }
    if (targetUser.role !== 'cliente') {
      throw new ConflictException(
        'El usuario no tiene rol compatible con customer profile',
      );
    }

    const [existing] = await db
      .select({ id: customerProfiles.id })
      .from(customerProfiles)
      .where(eq(customerProfiles.userId, dto.userId));
    if (existing) {
      throw new ConflictException('El usuario ya tiene customer profile');
    }

    const [created] = await db
      .insert(customerProfiles)
      .values({
        userId: dto.userId,
        street: dto.street,
        streetNumber: dto.streetNumber,
        postalCode: dto.postalCode,
        colony: dto.colony,
        city: dto.city,
        state: dto.state,
        rfc: dto.rfc,
        businessName: dto.businessName,
      })
      .returning();
    return created;
  }


  // Actualiza un perfil de cliente.
  async updateCustomerProfile(id: number, dto: UpdateCustomerProfileDto) {
    const [updated] = await db
      .update(customerProfiles)
      .set({
        street: dto.street,
        streetNumber: dto.streetNumber,
        postalCode: dto.postalCode,
        colony: dto.colony,
        city: dto.city,
        state: dto.state,
        rfc: dto.rfc,
        businessName: dto.businessName,
        updatedAt: new Date(),
      })
      .where(eq(customerProfiles.id, id))
      .returning();

    if (!updated) {
      throw new NotFoundException('Customer profile no encontrado');
    }
    return updated;
  }

  
  // Elimina un perfil de cliente.
  async deleteCustomerProfile(id: number) {
    const [deleted] = await db
      .delete(customerProfiles)
      .where(eq(customerProfiles.id, id))
      .returning({ id: customerProfiles.id });

    if (!deleted) {
      throw new NotFoundException('Customer profile no encontrado');
    }
  }

  // Lista perfiles de repartidores, con filtro opcional por `userId`.
  async listDriverProfiles(userId?: string) {
    if (userId) {
      return db
        .select()
        .from(driverProfiles)
        .where(eq(driverProfiles.userId, userId));
    }
    return db.select().from(driverProfiles);
  }

  // Obtiene un perfil de repartidor por id.
  async getDriverProfileById(id: number) {
    const [profile] = await db
      .select()
      .from(driverProfiles)
      .where(eq(driverProfiles.id, id));
    if (!profile) {
      throw new NotFoundException('Driver profile no encontrado');
    }
    return profile;
  }

  // Crea un perfil de repartidor asociado a un usuario.
  async createDriverProfile(dto: CreateDriverProfileDto) {
    const [targetUser] = await db
      .select({ id: user.id, role: user.role })
      .from(user)
      .where(eq(user.id, dto.userId));
    if (!targetUser) {
      throw new NotFoundException('Usuario no encontrado');
    }
    if (targetUser.role !== 'repartidor') {
      throw new ConflictException(
        'El usuario no tiene rol compatible con driver profile',
      );
    }

    const [existing] = await db
      .select({ id: driverProfiles.id })
      .from(driverProfiles)
      .where(eq(driverProfiles.userId, dto.userId));
    if (existing) {
      throw new ConflictException('El usuario ya tiene driver profile');
    }

    const [created] = await db
      .insert(driverProfiles)
      .values({
        userId: dto.userId,
        street: dto.street,
        streetNumber: dto.streetNumber,
        postalCode: dto.postalCode,
        colony: dto.colony,
        city: dto.city,
        state: dto.state,
        vehicleType: dto.vehicleType,
        availability: dto.availability,
        ineUrl: dto.ineUrl,
        driverLicenseUrl: dto.driverLicenseUrl,
        vehiclePhotoUrl: dto.vehiclePhotoUrl,
      })
      .returning();
    return created;
  }

  // Actualiza el perfil de repartidor.
  async updateDriverProfile(id: number, dto: UpdateDriverProfileDto) {
    const [updated] = await db
      .update(driverProfiles)
      .set({
        street: dto.street,
        streetNumber: dto.streetNumber,
        postalCode: dto.postalCode,
        colony: dto.colony,
        city: dto.city,
        state: dto.state,
        vehicleType: dto.vehicleType,
        availability: dto.availability,
        ineUrl: dto.ineUrl,
        driverLicenseUrl: dto.driverLicenseUrl,
        vehiclePhotoUrl: dto.vehiclePhotoUrl,
        updatedAt: new Date(),
      })
      .where(eq(driverProfiles.id, id))
      .returning();

    if (!updated) {
      throw new NotFoundException('Driver profile no encontrado');
    }
    return updated;
  }

  // Elimina un perfil de repartidor.
  async deleteDriverProfile(id: number) {
    const [deleted] = await db
      .delete(driverProfiles)
      .where(eq(driverProfiles.id, id))
      .returning({ id: driverProfiles.id });

    if (!deleted) {
      throw new NotFoundException('Driver profile no encontrado');
    }
  }
}
