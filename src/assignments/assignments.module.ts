import { Module } from '@nestjs/common';
import { AssignmentsController } from './assignments.controller';
import { AssignmentsService } from './assignments.service';
import { TrackingModule } from '../tracking/tracking.module';
import { WalletModule } from '../wallet/wallet.module';

/**
 * Módulo de asignaciones (Fase 5).
 *
 * Objetivo:
 * - Encapsular el flujo de asignación/aceptación/rechazo de órdenes.
 */
@Module({
  imports: [TrackingModule, WalletModule],
  controllers: [AssignmentsController],
  providers: [AssignmentsService],
  exports: [AssignmentsService],
})
export class AssignmentsModule {}
