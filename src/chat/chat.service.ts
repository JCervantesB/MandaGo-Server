import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { eq, and, desc } from 'drizzle-orm';
import { db } from '../db';
import { chatChannels, chatMessages, orders, user } from '../db/schema';
import { TrackingGateway } from '../tracking/tracking.gateway';
import { uploadImageToCloudinary } from '../utils/cloudinary';

/**
 * Servicio de chat.
 * Propósito:
 * - Permite obtener o crear canales de chat para una orden.
 * - Permite enviar y recibir mensajes de chat.
 */
@Injectable()
export class ChatService {
  constructor(private readonly trackingGateway: TrackingGateway) {}

  async getOrCreateChannel(orderId: number, requestingUserId: string) {
    const [order] = await db.select({ userId: orders.userId, driverId: orders.driverId }).from(orders).where(eq(orders.id, orderId));
    if (!order) throw new NotFoundException('Orden no encontrada');

    if (requestingUserId !== order.userId && requestingUserId !== order.driverId) {
      throw new ForbiddenException('No tienes acceso a este chat');
    }

    const [channel] = await db.select().from(chatChannels).where(eq(chatChannels.orderId, orderId));
    if (channel) {
      const [customer] = await db.select({ name: user.name }).from(user).where(eq(user.id, channel.customerId));
      const [driver] = await db.select({ name: user.name }).from(user).where(eq(user.id, channel.driverId));
      return { ...channel, customerName: customer?.name ?? 'Cliente', driverName: driver?.name ?? 'Repartidor' };
    }

    const customerId = order.userId;
    const driverId = order.driverId;
    if (!driverId) throw new NotFoundException('La orden aún no tiene repartidor asignado');

    const [newChannel] = await db.insert(chatChannels).values({ orderId, customerId, driverId }).returning();
    const [customer] = await db.select({ name: user.name }).from(user).where(eq(user.id, customerId));
    const [driver] = await db.select({ name: user.name }).from(user).where(eq(user.id, driverId));
    return { ...newChannel, customerName: customer?.name ?? 'Cliente', driverName: driver?.name ?? 'Repartidor' };
  }

  /**
   * Obtiene un canal de chat con los nombres de los usuarios.
   * Propósito:
   * - Devuelve los nombres de los usuarios (cliente y repartidor) asociados a un canal de chat.
   */
  async getChannelWithNames(channelId: number, requestingUserId: string) {
    const [channel] = await db.select().from(chatChannels).where(eq(chatChannels.id, channelId));
    if (!channel) throw new NotFoundException('Canal no encontrado');

    if (requestingUserId !== channel.customerId && requestingUserId !== channel.driverId) {
      throw new ForbiddenException('No tienes acceso a este chat');
    }

    const [customer] = await db.select({ id: user.id, name: user.name, email: user.email }).from(user).where(eq(user.id, channel.customerId));
    const [driver] = await db.select({ id: user.id, name: user.name, email: user.email }).from(user).where(eq(user.id, channel.driverId));

    return {
      ...channel,
      customerName: customer?.name ?? 'Cliente',
      customerEmail: customer?.email,
      driverName: driver?.name ?? 'Repartidor',
      driverEmail: driver?.email,
    };
  }

  /**
   * Permite mostrar los nombres de los usuarios y la ID de la orden en el chat para administradores (historial de mensajes).
   */
  async getChannelWithNamesAdmin(channelId: number) {
    const [channel] = await db.select().from(chatChannels).where(eq(chatChannels.id, channelId));
    if (!channel) throw new NotFoundException('Canal no encontrado');

    const [customer] = await db.select({ id: user.id, name: user.name, email: user.email }).from(user).where(eq(user.id, channel.customerId));
    const [driver] = await db.select({ id: user.id, name: user.name, email: user.email }).from(user).where(eq(user.id, channel.driverId));
    const [order] = await db.select({ publicId: orders.publicId }).from(orders).where(eq(orders.id, channel.orderId));

    return {
      ...channel,
      customerName: customer?.name ?? 'Cliente',
      customerEmail: customer?.email,
      driverName: driver?.name ?? 'Repartidor',
      driverEmail: driver?.email,
      orderPublicId: order?.publicId ?? `#${channel.orderId}`,
    };
  }

  /**
   * Permite obtener todos los mensajes de un canal de chat para administradores.
   */
  async getMessagesAdmin(channelId: number) {
    const [channel] = await db.select().from(chatChannels).where(eq(chatChannels.id, channelId));
    if (!channel) throw new NotFoundException('Canal no encontrado');

    const messages = await db
      .select({
        id: chatMessages.id,
        channelId: chatMessages.channelId,
        senderId: chatMessages.senderId,
        content: chatMessages.content,
        createdAt: chatMessages.createdAt,
      })
      .from(chatMessages)
      .where(eq(chatMessages.channelId, channelId))
      .orderBy(chatMessages.createdAt);

    const [customer] = await db.select({ name: user.name }).from(user).where(eq(user.id, channel.customerId));
    const [driver] = await db.select({ name: user.name }).from(user).where(eq(user.id, channel.driverId));

    return {
      channel: {
        ...channel,
        customerName: customer?.name ?? 'Cliente',
        driverName: driver?.name ?? 'Repartidor',
      },
      messages,
    };
  }

  /**
   * Permite obtener todos los canales de chat para un usuario.
   * Propósito:
   * - Se usa para los filtros de chats en la interfaz de administrador.
   */
  async getChannelsForUser(userId: string) {
    const channels = await db
      .select({
        id: chatChannels.id,
        orderId: chatChannels.orderId,
        customerId: chatChannels.customerId,
        driverId: chatChannels.driverId,
        createdAt: chatChannels.createdAt,
        updatedAt: chatChannels.updatedAt,
      })
      .from(chatChannels)
      .where(and(eq(chatChannels.customerId, userId)))
      .orderBy(desc(chatChannels.updatedAt));

    const channelsAsDriver = await db
      .select({
        id: chatChannels.id,
        orderId: chatChannels.orderId,
        customerId: chatChannels.customerId,
        driverId: chatChannels.driverId,
        createdAt: chatChannels.createdAt,
        updatedAt: chatChannels.updatedAt,
      })
      .from(chatChannels)
      .where(eq(chatChannels.driverId, userId))
      .orderBy(desc(chatChannels.updatedAt));

    const allChannels = [...channels, ...channelsAsDriver];
    const unique = allChannels.filter((c, i, a) => a.findIndex(x => x.id === c.id) === i);
    return unique;
  }

  /**
   * Permite obtener todos los mensajes de un canal de chat para un usuario.
   */
  async getMessages(channelId: number, requestingUserId: string) {
    const [channel] = await db.select().from(chatChannels).where(eq(chatChannels.id, channelId));
    if (!channel) throw new NotFoundException('Canal no encontrado');

    if (requestingUserId !== channel.customerId && requestingUserId !== channel.driverId) {
      throw new ForbiddenException('No tienes acceso a este chat');
    }

    return db
      .select({
        id: chatMessages.id,
        channelId: chatMessages.channelId,
        senderId: chatMessages.senderId,
        content: chatMessages.content,
        createdAt: chatMessages.createdAt,
      })
      .from(chatMessages)
      .where(eq(chatMessages.channelId, channelId))
      .orderBy(chatMessages.createdAt);
  }

  /**
   * Permite enviar mensajes de chat.
   */
  async sendMessage(channelId: number, senderId: string, content?: string, imageBase64?: string, imageMimeType?: string) {
    const [channel] = await db.select().from(chatChannels).where(eq(chatChannels.id, channelId));
    if (!channel) throw new NotFoundException('Canal no encontrado');

    if (senderId !== channel.customerId && senderId !== channel.driverId) {
      throw new ForbiddenException('No tienes acceso a este chat');
    }

    let imageUrl: string | undefined;
    if (imageBase64) {
      imageUrl = await uploadImageToCloudinary(imageBase64, imageMimeType, 'mandago/chat');
    }

    const [message] = await db.insert(chatMessages).values({
      channelId,
      senderId,
      content: content || '',
      imageUrl,
    }).returning();

    await db.update(chatChannels).set({ updatedAt: new Date() }).where(eq(chatChannels.id, channelId));

    this.trackingGateway.emitChatMessage(channelId, {
      id: message.id,
      channelId: message.channelId,
      senderId: message.senderId,
      content: message.content,
      imageUrl: message.imageUrl,
      createdAt: message.createdAt,
    });

    return message;
  }

  /**
   * Permite obtener todos los canales de chat para administradores.
   */
  async getAllChannelsForAdmin() {
    const channels = await db
      .select({
        id: chatChannels.id,
        orderId: chatChannels.orderId,
        customerId: chatChannels.customerId,
        driverId: chatChannels.driverId,
        createdAt: chatChannels.createdAt,
        updatedAt: chatChannels.updatedAt,
      })
      .from(chatChannels)
      .orderBy(desc(chatChannels.updatedAt));

    const result = await Promise.all(
      channels.map(async (channel) => {
        const [customer] = await db.select({ id: user.id, name: user.name }).from(user).where(eq(user.id, channel.customerId));
        const [driver] = await db.select({ id: user.id, name: user.name }).from(user).where(eq(user.id, channel.driverId));
        const [order] = await db.select({ publicId: orders.publicId }).from(orders).where(eq(orders.id, channel.orderId));

        const [lastMessage] = await db
          .select({ content: chatMessages.content, createdAt: chatMessages.createdAt })
          .from(chatMessages)
          .where(eq(chatMessages.channelId, channel.id))
          .orderBy(desc(chatMessages.createdAt))
          .limit(1);

        return {
          ...channel,
          customerName: customer?.name ?? 'Cliente',
          driverName: driver?.name ?? 'Repartidor',
          orderPublicId: order?.publicId ?? `#${channel.orderId}`,
          lastMessage: lastMessage?.content ?? null,
          lastMessageAt: lastMessage?.createdAt ?? channel.updatedAt,
        };
      }),
    );

    return result;
  }
}