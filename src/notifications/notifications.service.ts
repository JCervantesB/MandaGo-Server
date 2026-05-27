import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { eq, and, desc, isNull } from 'drizzle-orm';
import axios from 'axios';
import { db } from '../db';
import { notifications, user, userPushTokens } from '../db/schema';

/**
 * Archivo: notifications.service
 *
 * Propósito:
 * - Encapsular la lógica de notificaciones in-app y push.
 *
 * Responsabilidad dentro de la arquitectura:
 * - Persistir notificaciones en DB (in-app).
 * - Registrar tokens de push por usuario.
 * - Enviar push notifications directamente via Expo Push API.
 *
 * Referencias:
 * - SPEC-015: Notificaciones In-App
 * - SPEC-016: Push Notifications
 */
@Injectable()
export class NotificationsService {
  constructor(private readonly configService: ConfigService) {}

  async listForUser(userId: string) {
    return db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async markRead(userId: string, notificationId: number) {
    const [found] = await db
      .select({ id: notifications.id, owner: notifications.userId })
      .from(notifications)
      .where(eq(notifications.id, notificationId));

    if (!found || found.owner !== userId) {
      throw new NotFoundException('Notificación no encontrada');
    }

    const [updated] = await db
      .update(notifications)
      .set({ readAt: new Date() })
      .where(
        and(
          eq(notifications.id, notificationId),
          eq(notifications.userId, userId),
        ),
      )
      .returning();

    return updated ?? null;
  }

  async registerPushToken(input: {
    userId: string;
    token: string;
    platform?: 'ios' | 'android' | 'web';
  }) {
    const now = new Date();

    const [existing] = await db
      .select({ id: userPushTokens.id })
      .from(userPushTokens)
      .where(eq(userPushTokens.token, input.token));

    if (existing) {
      const [updated] = await db
        .update(userPushTokens)
        .set({ userId: input.userId, platform: input.platform, updatedAt: now })
        .where(eq(userPushTokens.id, existing.id))
        .returning();
      return updated ?? null;
    }

    const [created] = await db
      .insert(userPushTokens)
      .values({
        userId: input.userId,
        token: input.token,
        platform: input.platform,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    return created ?? null;
  }

  async createInAppNotification(input: {
    userId: string;
    type: string;
    title: string;
    body: string;
    data?: Record<string, unknown>;
    sendPush?: boolean;
  }) {
    const [created] = await db
      .insert(notifications)
      .values({
        userId: input.userId,
        type: input.type,
        title: input.title,
        body: input.body,
        data: input.data,
      })
      .returning();

    const createdNotification = created ?? null;

    if (input.sendPush) {
      await this.sendPushNotification(input.userId, input.title, input.body, input.data);
    }

    return createdNotification;
  }

  async notifyAllAdmins(input: {
    type: string;
    title: string;
    body: string;
    data?: Record<string, unknown>;
    sendPush?: boolean;
  }) {
    const admins = await db
      .select({ id: user.id })
      .from(user)
      .where(and(eq(user.role, 'admin'), eq(user.status, 'activo')));

    const tasks = admins.map((a) =>
      this.createInAppNotification({
        userId: a.id,
        type: input.type,
        title: input.title,
        body: input.body,
        data: input.data,
        sendPush: input.sendPush,
      }),
    );

    await Promise.all(tasks);
    return { ok: true, count: admins.length };
  }

  async countUnread(userId: string) {
    const rows = await db
      .select({ id: notifications.id })
      .from(notifications)
      .where(
        and(eq(notifications.userId, userId), isNull(notifications.readAt)),
      );
    return rows.length;
  }

  async sendPushNotification(
    userId: string,
    title: string,
    body: string,
    data?: Record<string, unknown>,
  ) {
    const tokens = await db
      .select({ token: userPushTokens.token, platform: userPushTokens.platform })
      .from(userPushTokens)
      .where(eq(userPushTokens.userId, userId));

    if (tokens.length === 0) return { ok: false, reason: 'no_tokens' };

    const accessToken = this.configService.get<string>('EXPO_ACCESS_TOKEN');
    if (!accessToken) {
      console.error('EXPO_ACCESS_TOKEN not configured');
      return { ok: false, reason: 'no_token_configured' };
    }

    const messages = tokens.map((t) => ({
      to: t.token,
      title,
      body,
      data: data ?? undefined,
      priority: 'high' as const,
    }));

    try {
      const response = await axios.post('https://exp.host/--/api/v2/push/send', messages, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });
      return { ok: true, response: response.data };
    } catch (error) {
      console.error('Expo Push error:', error);
      return { ok: false, reason: 'request_failed' };
    }
  }

  getExpoAccessToken() {
    return this.configService.get<string>('EXPO_ACCESS_TOKEN');
  }
}
