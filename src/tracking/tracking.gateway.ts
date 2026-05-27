import { Injectable } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { SubscribeOrderRoomDto } from './tracking.dto';

/**
 * Gateway de tiempo real (Socket.IO) para tracking.
 *
 * Eventos (SPEC-011 / SPEC-014):
 * - Cliente/operador/admin se suscribe a una orden: `order:subscribe`
 * - Backend emite ubicación: `location_update`
 * - Backend emite cambios de estado: `state_change`
 */
@WebSocketGateway({
  path: '/socket.io',
  cors: {
    origin: '*',
    credentials: true,
  },
})
@Injectable()
export class TrackingGateway {
  @WebSocketServer()
  private readonly server!: Server;

  private orderRoom(orderId: number) {
    return `order:${orderId}`;
  }

  /**
   * Suscripción a una "room" por orderId.
   */
  @SubscribeMessage('order:subscribe')
  async subscribeOrder(
    @MessageBody() body: SubscribeOrderRoomDto,
    @ConnectedSocket() socket: Socket,
  ) {
    console.log(`[TrackingGateway] order:subscribe - orderId=${body.orderId}, socketId=${socket.id}, rooms=${Object.keys(socket.rooms)}`);
    await socket.join(this.orderRoom(body.orderId));
    console.log(`[TrackingGateway] Socket joined room order:${body.orderId}, rooms after join=${Object.keys(socket.rooms)}`);
    return { ok: true };
  }

  /** 
   * Suscripción a una "driverroom".
   */
  @SubscribeMessage('driver:subscribe')
  async subscribeDriver(
    @MessageBody() body: { driverId: string },
    @ConnectedSocket() socket: Socket,
  ) {
    await socket.join(`driver:${body.driverId}`);
    return { ok: true };
  }

  @SubscribeMessage('drivers:join')
  async joinDriversRoom(@ConnectedSocket() socket: Socket) {
    await socket.join('drivers');
    return { ok: true };
  }

  /**
   * Emite una actualización de ubicación a todos los repartidores.
   */
  emitLocationUpdate(orderId: number, payload: unknown) {
    const room = this.orderRoom(orderId);
    console.log(`[TrackingGateway] Emitting location_update to room ${room}, payload=${JSON.stringify(payload)}, sockets in room=${this.server.sockets.adapter.rooms.get(room)?.size ?? 'unknown'}`);
    this.server.to(room).emit('location_update', payload);
  }

  /**
   * Emite una actualización de estado a todos los repartidores.
   */
  emitStateChange(orderId: number, payload: unknown) {
    this.server.to(this.orderRoom(orderId)).emit('state_change', payload);
  }

  /**
   * Emite una oferta de orden a un repartidor.
   * El repartidor debe estar suscrito a la "room" de drivers.
   * El repartidor debe estar a un distancia máxima de 3 km.
   */
  emitOrderOffer(driverId: string, orderId: number, distanceKm: number, expiresAt: Date) {
    this.server.to(`driver:${driverId}`).emit('order:offer', {
      orderId,
      distanceKm,
      expiresAt: expiresAt.toISOString(),
    });
  }

  emitOrderBroadcast(orderId: number) {
    this.server.to('drivers').emit('order:available', { orderId });
  }

  emitOrderOfferExpired(orderId: number) {
    this.server.to('drivers').emit('order:offer_expired', { orderId });
  }

  emitDriverLocationUpdate(driverId: string, lat: number, lng: number) {
    this.server.to('drivers').emit('driver:location', { driverId, lat, lng });
  }

  emitToDriver(driverId: string, event: string, payload: unknown) {
    this.server.to(`driver:${driverId}`).emit(event, payload);
  }

  emitChatMessage(channelId: number, payload: unknown) {
    this.server.to(`chat:${channelId}`).emit('chat:message', payload);
  }

  // Suscripción a un canal de chat.
  @SubscribeMessage('chat:join')
  async joinChatChannel(
    @MessageBody() body: { channelId: number },
    @ConnectedSocket() socket: Socket,
  ) {
    await socket.join(`chat:${body.channelId}`);
    return { ok: true };
  }

  // Abandono de un canal de chat.
  @SubscribeMessage('chat:leave')
  async leaveChatChannel(
    @MessageBody() body: { channelId: number },
    @ConnectedSocket() socket: Socket,
  ) {
    await socket.leave(`chat:${body.channelId}`);
    return { ok: true };
  }
}
