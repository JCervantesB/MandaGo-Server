import { ConflictException, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { randomBytes } from 'crypto';
import { db } from '../db';
import { user, customerProfiles, driverProfiles } from '../db/schema';
import { auth } from '../auth/better-auth.instance';
import { DocumentUploadService } from '../common/document-upload.service';
import { UserQueryService } from './user-query.service';

export type CreateClientByAdminInput = {
  email: string;
  name: string;
  phone: string;
  street: string;
  streetNumber?: string;
  postalCode: string;
  colony: string;
  city: string;
  state: string;
  rfc?: string;
  businessName?: string;
};

export type CreateDriverByAdminInput = {
  email: string;
  name: string;
  phone: string;
  street?: string;
  streetNumber?: string;
  postalCode?: string;
  colony?: string;
  city?: string;
  state?: string;
  vehicleType?: string;
  ineUrl?: string;
  driverLicenseUrl?: string;
  vehiclePhotoUrl?: string;
  ineBase64?: string;
  ineMimeType?: string;
  driverLicenseBase64?: string;
  driverLicenseMimeType?: string;
  vehiclePhotoBase64?: string;
  vehiclePhotoMimeType?: string;
};

export interface CreateUserResult {
  user: typeof user.$inferSelect;
  profile: typeof customerProfiles.$inferSelect | typeof driverProfiles.$inferSelect;
  temporaryPassword: string;
}

@Injectable()
export class UserCreationService {
  constructor(
    private readonly queryService: UserQueryService,
    private readonly documentUploadService: DocumentUploadService,
  ) {}

  private generateTemporaryPassword() {
    return randomBytes(16).toString('hex').slice(0, 12);
  }

  async createClientByAdmin(input: CreateClientByAdminInput) {
    const email = input.email.trim().toLowerCase();
    const existing = await this.queryService.findByEmail(email);
    if (existing) {
      throw new ConflictException('El email ya está registrado');
    }

    const password = this.generateTemporaryPassword();

    await auth.api.signUpEmail({
      body: {
        email,
        password,
        name: input.name,
      },
    });

    const [createdUser] = await db
      .update(user)
      .set({
        role: 'cliente',
        status: 'activo',
        phone: input.phone,
      })
      .where(eq(user.email, email))
      .returning();

    if (!createdUser) {
      throw new ConflictException('No se pudo crear el usuario cliente');
    }

    const [profile] = await db
      .insert(customerProfiles)
      .values({
        userId: createdUser.id,
        street: input.street,
        streetNumber: input.streetNumber,
        postalCode: input.postalCode,
        colony: input.colony,
        city: input.city,
        state: input.state,
        rfc: input.rfc,
        businessName: input.businessName,
      })
      .returning();

    return {
      user: createdUser,
      customerProfile: profile,
      temporaryPassword: password,
    };
  }

  async createDriverByAdmin(input: CreateDriverByAdminInput) {
    const email = input.email.trim().toLowerCase();
    const existing = await this.queryService.findByEmail(email);
    if (existing) {
      throw new ConflictException('El email ya está registrado');
    }

    const password = this.generateTemporaryPassword();

    await auth.api.signUpEmail({
      body: {
        email,
        password,
        name: input.name,
      },
    });

    const [createdUser] = await db
      .update(user)
      .set({
        role: 'repartidor',
        status: 'pendiente_verificacion',
        phone: input.phone,
      })
      .where(eq(user.email, email))
      .returning();

    if (!createdUser) {
      throw new ConflictException('No se pudo crear el usuario repartidor');
    }

    const ineUrl =
      input.ineUrl ??
      (input.ineBase64
        ? await this.documentUploadService.uploadDocument({
            userId: createdUser.id,
            type: 'ine',
            base64: input.ineBase64,
            mimeType: input.ineMimeType,
          }).then(r => r.url)
        : undefined);

    const driverLicenseUrl =
      input.driverLicenseUrl ??
      (input.driverLicenseBase64
        ? await this.documentUploadService.uploadDocument({
            userId: createdUser.id,
            type: 'driver_license',
            base64: input.driverLicenseBase64,
            mimeType: input.driverLicenseMimeType,
          }).then(r => r.url)
        : undefined);

    const vehiclePhotoUrl =
      input.vehiclePhotoUrl ??
      (input.vehiclePhotoBase64
        ? await this.documentUploadService.uploadDocument({
            userId: createdUser.id,
            type: 'vehicle_photo',
            base64: input.vehiclePhotoBase64,
            mimeType: input.vehiclePhotoMimeType,
          }).then(r => r.url)
        : undefined);

    const [profile] = await db
      .insert(driverProfiles)
      .values({
        userId: createdUser.id,
        street: input.street,
        streetNumber: input.streetNumber,
        postalCode: input.postalCode,
        colony: input.colony,
        city: input.city,
        state: input.state,
        vehicleType: input.vehicleType,
        ineUrl,
        driverLicenseUrl,
        vehiclePhotoUrl,
      })
      .returning();

    return {
      user: createdUser,
      driverProfile: profile,
      temporaryPassword: password,
    };
  }
}