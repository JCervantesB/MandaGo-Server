import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../common/current-user.decorator';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import {
  CreateSettlementAdjustmentDto,
  ListSettlementRecordsDto,
} from './settlements.dto';
import { SettlementsService } from './settlements.service';

/**
 * Controlador de conciliación (Fase 10).
 *
 * Seguridad:
 * - Requiere rol `admin`.
 *
 * Endpoints:
 * - Listar conciliaciones.
 * - Marcar una conciliación como finalizada.
 * - Registrar ajustes manuales.
 */
@Controller('settlements')
@UseGuards(RolesGuard)
@Roles('admin')
export class SettlementsController {
  constructor(private readonly settlementsService: SettlementsService) {}

  /**
   * Lista registros de conciliación.
   *
   * Ejemplo:
   * - GET `/api/settlements?status=pendiente`
   */
  @Get()
  async list(@Query() query: ListSettlementRecordsDto) {
    return this.settlementsService.listSettlementRecords({
      status: query.status,
    });
  }

  /**
   * Marca una orden como conciliada.
   */
  @Post(':orderId/settle')
  async settle(
    @CurrentUser() adminId: string,
    @Param('orderId', ParseIntPipe) orderId: number,
  ) {
    return this.settlementsService.settleOrder(orderId, adminId);
  }

  /**
   * Registra un ajuste manual en la conciliación de una orden.
   */
  @Post(':orderId/adjustments')
  async addAdjustment(
    @CurrentUser() adminId: string,
    @Param('orderId', ParseIntPipe) orderId: number,
    @Body() dto: CreateSettlementAdjustmentDto,
  ) {
    return this.settlementsService.addAdjustment(orderId, adminId, dto);
  }
}
