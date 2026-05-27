import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../common/current-user.decorator';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import { OrdersService } from './orders.service';
import { ConfirmDeliveryEvidenceDto, UpdateOrderStatusDto } from './orders.dto';

/**
 * Controlador de órdenes para el rol repartidor (Fase 5).
 *
 * Endpoints:
 * - Listar órdenes pendientes de aceptación (asignadas al repartidor).
 * - Listar órdenes activas del repartidor.
 * - Actualizar el estado de una orden durante la ejecución.
 * - Confirmar entrega con evidencia (Cloudinary) y datos de receptor.
 */
@Controller('driver/orders')
@UseGuards(RolesGuard)
@Roles('repartidor')
export class OrdersDriverController {
  constructor(private readonly ordersService: OrdersService) {}

  /**
   * Órdenes activas del repartidor (asignadas, aceptadas, en proceso).
   * Estados: asignado, aceptado, en_recorrido, recogido, en_entrega
   */
  @Get('active')
  async listActiveOrders(@CurrentUser() driverId: string) {
    return this.ordersService.listActiveOrdersForDriver(driverId);
  }

  /**
   * Órdenes disponibles para reclamar (estado = disponible).
   * No requiere driverId.
   */
  @Get('available')
  async listAvailable() {
    return this.ordersService.listAvailableOrdersForDriver();
  }

  /**
   * Órdenes pendientes de aceptación:
   * - `orders.status = asignado`
   * - `assignments.status = asignado`
   */
  @Get('assigned')
  async listPendingAcceptance(@CurrentUser() driverId: string) {
    return this.ordersService.listOrdersPendingAcceptanceForDriver(driverId);
  }

  /**
   * Últimos pedidos entregados por el repartidor.
   * Estados: entregado
   */
  @Get('delivered')
  async listDelivered(@CurrentUser() driverId: string) {
    return this.ordersService.listDeliveredOrdersForDriver(driverId);
  }

  /**
   * Actualiza el estado de una orden (flujo operativo del repartidor).
   */
  @Patch(':id/status')
  async updateStatus(
    @CurrentUser() driverId: string,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateOrderStatusByDriver(id, driverId, dto);
  }

  /**
   * Confirma la entrega de una orden (solo repartidor asignado).
   *
   * Reglas:
   * - La orden debe estar en estado `en_entrega`.
   * - Sube la foto a Cloudinary y persiste la URL en la orden.
   * - Guarda datos del receptor y `deliveredAt`.
   * - Cambia el estado de la orden a `entregado` y registra eventos/historial.
   *
   * Referencias:
   * - SPEC-010: Evidencia de Entrega
   * - SPEC-025: Módulo de Archivos (Cloudinary)
   */
  @Post(':id/delivery/confirm')
  async confirmDelivery(
    @CurrentUser() driverId: string,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ConfirmDeliveryEvidenceDto,
  ) {
    return this.ordersService.confirmDeliveryWithEvidence(id, driverId, dto);
  }

  @Post(':id/claim')
  async claimOrder(
    @CurrentUser() driverId: string,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.ordersService.claimOrder(id, driverId);
  }

  @Post(':id/abandon')
  async abandonOrder(
    @CurrentUser() driverId: string,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.ordersService.abandonOrder(id, driverId);
  }

  @Get('stats')
  async getDriverStats(@CurrentUser() driverId: string) {
    return this.ordersService.getDriverStatsDetailed(driverId);
  }
}
