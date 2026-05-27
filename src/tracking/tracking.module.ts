import { Module } from '@nestjs/common';
import { TrackingController } from './tracking.controller';
import { TrackingGateway } from './tracking.gateway';
import { TrackingService } from './tracking.service';

/**
 * Módulo de tracking (Fase 6).
 *
 * Objetivo:
 * - Persistir ubicación de repartidores.
 * - Exponer endpoint HTTP de tracking.
 * - Emitir actualizaciones por WebSocket.
 */
@Module({
  controllers: [TrackingController],
  providers: [TrackingService, TrackingGateway],
  exports: [TrackingService, TrackingGateway],
})
export class TrackingModule {}
