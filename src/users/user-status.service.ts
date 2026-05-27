import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { user } from '../db/schema';
import { UserNotificationService } from './user-notification.service';

@Injectable()
export class UserStatusService {
  constructor(private readonly notificationService: UserNotificationService) {}

  async updateStatus(id: string, status: 'activo' | 'deshabilitado') {
    const [updated] = await db
      .update(user)
      .set({ status })
      .where(eq(user.id, id))
      .returning();

    if (updated && status === 'activo') {
      await this.notificationService.sendAccountApproved(updated.id, updated.name ?? 'Usuario', updated.email);
    }

    return updated ?? null;
  }

  async rejectUser(id: string, reason: string) {
    const [updated] = await db
      .update(user)
      .set({ status: 'deshabilitado' })
      .where(eq(user.id, id))
      .returning();

    if (updated) {
      await this.notificationService.sendAccountRejected(updated.id, updated.name ?? 'Usuario', updated.email, reason);
    }

    return updated ?? null;
  }

  async updateUserPhone(userId: string, phone: string) {
    const [updated] = await db
      .update(user)
      .set({ phone })
      .where(eq(user.id, userId))
      .returning();
    return updated ?? null;
  }

  async updateUserName(userId: string, name: string) {
    const [updated] = await db
      .update(user)
      .set({ name })
      .where(eq(user.id, userId))
      .returning();
    return updated ?? null;
  }
}