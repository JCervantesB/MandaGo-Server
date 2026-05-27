import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { user, driverProfiles, customerProfiles } from '../db/schema';

export interface UserStatusResult {
  id: string;
  role: 'admin' | 'cliente' | 'repartidor';
  status: 'pendiente_verificacion' | 'activo' | 'deshabilitado';
  profileCompleted: boolean;
}

@Injectable()
export class OnboardingUserStatusService {
  async getStatus(userId: string): Promise<UserStatusResult | null> {
    const [row] = await db
      .select({
        id: user.id,
        role: user.role,
        status: user.status,
      })
      .from(user)
      .where(eq(user.id, userId));

    if (!row) return null;

    let profileCompleted = false;

    if (row.role === 'cliente') {
      const [profile] = await db
        .select({
          street: customerProfiles.street,
          postalCode: customerProfiles.postalCode,
          colony: customerProfiles.colony,
          city: customerProfiles.city,
          state: customerProfiles.state,
          rfc: customerProfiles.rfc,
          businessName: customerProfiles.businessName,
        })
        .from(customerProfiles)
        .where(eq(customerProfiles.userId, userId));

      profileCompleted = Boolean(
        profile?.street &&
        profile?.postalCode &&
        profile?.colony &&
        profile?.city &&
        profile?.state &&
        profile?.rfc &&
        profile?.businessName,
      );
    }

    if (row.role === 'repartidor') {
      const [profile] = await db
        .select({
          street: driverProfiles.street,
          postalCode: driverProfiles.postalCode,
          colony: driverProfiles.colony,
          city: driverProfiles.city,
          state: driverProfiles.state,
          vehicleType: driverProfiles.vehicleType,
          ineUrl: driverProfiles.ineUrl,
          driverLicenseUrl: driverProfiles.driverLicenseUrl,
          vehiclePhotoUrl: driverProfiles.vehiclePhotoUrl,
        })
        .from(driverProfiles)
        .where(eq(driverProfiles.userId, userId));

      profileCompleted = Boolean(
        profile?.street &&
        profile?.postalCode &&
        profile?.colony &&
        profile?.city &&
        profile?.state &&
        profile?.vehicleType &&
        profile?.ineUrl &&
        profile?.driverLicenseUrl &&
        profile?.vehiclePhotoUrl,
      );
    }

    return { ...row, profileCompleted };
  }
}