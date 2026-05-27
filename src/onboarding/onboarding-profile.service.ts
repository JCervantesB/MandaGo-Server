import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { customerProfiles, driverProfiles, userDocuments } from '../db/schema';
import { DocumentUploadService } from '../common/document-upload.service';
import { OnboardingUserStatusService } from './onboarding-user-status.service';

export interface ClientProfileInput {
  street: string;
  streetNumber?: string;
  postalCode: string;
  colony: string;
  city: string;
  state: string;
  rfc: string;
  businessName: string;
}

export interface DriverProfileInput {
  street: string;
  streetNumber?: string;
  postalCode: string;
  colony: string;
  city: string;
  state: string;
  vehicleType: string;
  ine: { base64: string; mimeType: string; fileName?: string };
  driverLicense: { base64: string; mimeType: string; fileName?: string };
  vehiclePhoto: { base64: string; mimeType: string; fileName?: string };
}

export interface UserStatusResult {
  id: string;
  role: 'admin' | 'cliente' | 'repartidor';
  status: 'pendiente_verificacion' | 'activo' | 'deshabilitado';
  profileCompleted: boolean;
}

@Injectable()
export class OnboardingProfileService {
  constructor(
    private readonly documentUploadService: DocumentUploadService,
    private readonly userStatusService: OnboardingUserStatusService,
  ) {}

  async completeClientOnboarding(
    userId: string,
    input: ClientProfileInput,
  ): Promise<UserStatusResult> {
    const normalizedBusinessName = input.businessName.trim();

    await db
      .insert(customerProfiles)
      .values({
        userId,
        street: input.street.trim(),
        streetNumber: input.streetNumber?.trim() || null,
        postalCode: input.postalCode.trim(),
        colony: input.colony.trim(),
        city: input.city.trim(),
        state: input.state.trim(),
        rfc: input.rfc.trim().toUpperCase(),
        businessName: normalizedBusinessName,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: customerProfiles.userId,
        set: {
          street: input.street.trim(),
          streetNumber: input.streetNumber?.trim() || null,
          postalCode: input.postalCode.trim(),
          colony: input.colony.trim(),
          city: input.city.trim(),
          state: input.state.trim(),
          rfc: input.rfc.trim().toUpperCase(),
          businessName: normalizedBusinessName,
          updatedAt: new Date(),
        },
      });

    return this.userStatusService.getStatus(userId) as Promise<UserStatusResult>;
  }

  async completeDriverOnboarding(
    userId: string,
    input: DriverProfileInput,
  ): Promise<UserStatusResult> {
    const [ine, licencia, vehiculo] = await Promise.all([
      this.documentUploadService.uploadDocument({
        userId,
        type: 'ine',
        base64: input.ine.base64,
        mimeType: input.ine.mimeType,
        fileName: input.ine.fileName,
      }),
      this.documentUploadService.uploadDocument({
        userId,
        type: 'licencia',
        base64: input.driverLicense.base64,
        mimeType: input.driverLicense.mimeType,
        fileName: input.driverLicense.fileName,
      }),
      this.documentUploadService.uploadDocument({
        userId,
        type: 'vehiculo_foto',
        base64: input.vehiclePhoto.base64,
        mimeType: input.vehiclePhoto.mimeType,
        fileName: input.vehiclePhoto.fileName,
      }),
    ]);

    await db.transaction(async (dbTransaction) => {
      await dbTransaction
        .insert(driverProfiles)
        .values({
          userId,
          street: input.street.trim(),
          streetNumber: input.streetNumber?.trim() || null,
          postalCode: input.postalCode.trim(),
          colony: input.colony.trim(),
          city: input.city.trim(),
          state: input.state.trim(),
          vehicleType: input.vehicleType,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: driverProfiles.userId,
          set: {
            street: input.street.trim(),
            streetNumber: input.streetNumber?.trim() || null,
            postalCode: input.postalCode.trim(),
            colony: input.colony.trim(),
            city: input.city.trim(),
            state: input.state.trim(),
            vehicleType: input.vehicleType,
            updatedAt: new Date(),
          },
        });

      await dbTransaction
        .update(driverProfiles)
        .set({
          ineUrl: ine.url,
          driverLicenseUrl: licencia.url,
          vehiclePhotoUrl: vehiculo.url,
          updatedAt: new Date(),
        })
        .where(eq(driverProfiles.userId, userId));

      const now = new Date();
      const docs = [
        { type: 'ine' as const, doc: ine, mimeType: input.ine.mimeType },
        {
          type: 'licencia' as const,
          doc: licencia,
          mimeType: input.driverLicense.mimeType,
        },
        {
          type: 'vehiculo_foto' as const,
          doc: vehiculo,
          mimeType: input.vehiclePhoto.mimeType,
        },
      ];

      for (const item of docs) {
        await dbTransaction
          .insert(userDocuments)
          .values({
            userId,
            type: item.type,
            url: item.doc.url,
            mimeType: item.mimeType,
            fileName: item.doc.fileName,
            sizeBytes: item.doc.sizeBytes,
            createdAt: now,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [userDocuments.userId, userDocuments.type],
            set: {
              url: item.doc.url,
              mimeType: item.mimeType,
              fileName: item.doc.fileName,
              sizeBytes: item.doc.sizeBytes,
              updatedAt: now,
            },
          });
      }
    });

    return this.userStatusService.getStatus(userId) as Promise<UserStatusResult>;
  }
}