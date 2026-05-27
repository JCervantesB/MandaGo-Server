import { Injectable, Logger } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { user, customerProfiles, driverProfiles } from '../db/schema';
import { EmailService } from '../email/email.service';

export interface SetupInput {
  role: 'cliente' | 'repartidor';
  phone: string;
  name: string;
}

export interface SetupResult {
  id: string;
  role: 'admin' | 'cliente' | 'repartidor';
  status: 'pendiente_verificacion' | 'activo' | 'deshabilitado';
  phone: string | null;
}

@Injectable()
export class OnboardingSetupService {
  private readonly logger = new Logger(OnboardingSetupService.name);

  constructor(private readonly emailService: EmailService) {}

  async setup(userId: string, input: SetupInput): Promise<SetupResult | null> {
    const [userRecord] = await db
      .select({ email: user.email, name: user.name })
      .from(user)
      .where(eq(user.id, userId));

    await db.transaction(async (dbTransaction) => {
      await dbTransaction
        .update(user)
        .set({
          role: input.role,
          phone: input.phone,
          name: input.name,
          status: 'pendiente_verificacion',
        })
        .where(eq(user.id, userId));

      if (input.role === 'cliente') {
        await dbTransaction
          .insert(customerProfiles)
          .values({ userId, updatedAt: new Date() })
          .onConflictDoNothing({ target: customerProfiles.userId });
      }

      if (input.role === 'repartidor') {
        await dbTransaction
          .insert(driverProfiles)
          .values({ userId, updatedAt: new Date() })
          .onConflictDoNothing({ target: driverProfiles.userId });
      }
    });

    this.logger.log(
      `Onboarding setup completado: userId=${userId} role=${input.role}`,
    );

    if (userRecord?.email) {
      await this.emailService.sendWelcomeEmail(
        userRecord.name ?? 'Usuario',
        userRecord.email,
      );
    }

    const [updated] = await db
      .select({
        id: user.id,
        role: user.role,
        status: user.status,
        phone: user.phone,
      })
      .from(user)
      .where(eq(user.id, userId));

    return updated ?? null;
  }
}