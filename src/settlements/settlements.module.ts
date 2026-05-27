import { Module } from '@nestjs/common';
import { SettlementsController } from './settlements.controller';
import { SettlementsService } from './settlements.service';

/**
 * Módulo de conciliación (Fase 10).
 *
 * Objetivo:
 * - Exponer endpoints administrativos para conciliar el pago del producto (MXN).
 */
@Module({
  controllers: [SettlementsController],
  providers: [SettlementsService],
})
export class SettlementsModule {}
