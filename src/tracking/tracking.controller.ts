import {
  Body,
  Controller,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../common/current-user.decorator';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import { TrackingService } from './tracking.service';
import { UpdateDriverLocationDto } from './tracking.dto';

/**
 * Controlador HTTP de tracking (Fase 6).
 *
 * Endpoints:
 * - POST /api/tracking/location (rol repartidor)
 *
 * Referencias:
 * - SPEC-012: Actualización de Ubicación
 */
@Controller('tracking')
@UseGuards(RolesGuard)
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  /**
   * Recibe ubicación del repartidor y la persiste.
   */
  @Post('location')
  @Roles('repartidor')
  async postLocation(
    @CurrentUser() driverId: string,
    @Body() dto: UpdateDriverLocationDto,
  ) {
    return this.trackingService.updateLocation(driverId, dto);
  }
}
