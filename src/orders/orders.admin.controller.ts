import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { DriverMatcherService } from './driver-matcher.service';
import { OrderOfferService } from './order-offer.service';
import { SessionGuard } from '../common/session.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { CurrentUser } from '../common/current-user.decorator';

@Controller('admin/orders')
@UseGuards(SessionGuard, RolesGuard)
@Roles('admin')
export class OrdersAdminController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly driverMatcher: DriverMatcherService,
    private readonly orderOfferService: OrderOfferService,
  ) {}

  @Get()
  async listAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    return this.ordersService.listAllOrders(pageNum, limitNum, status);
  }

  @Get('stats')
  async getStats() {
    return this.ordersService.getAdminStats();
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return this.ordersService.getOrderById(parseInt(id, 10));
  }

  @Get(':id/eligible-drivers')
  async getEligibleDrivers(@Param('id') id: string) {
    const order = await this.ordersService.getOrderById(parseInt(id, 10));
    if (!order) {
      return { drivers: [], error: 'Orden no encontrada' };
    }

    const originLat = parseFloat(order.originLat ?? '0');
    const originLng = parseFloat(order.originLng ?? '0');

    if (isNaN(originLat) || isNaN(originLng)) {
      return {
        drivers: [],
        error: 'La orden no tiene coordenadas de origen',
        originLat: order.originLat,
        originLng: order.originLng,
      };
    }

    const drivers = await this.driverMatcher.getEligibleDriversForOrder(
      originLat,
      originLng,
      (order.priority ?? 'normal') as 'normal' | 'express' | 'urgente',
    );

    return { drivers, originLat, originLng };
  }

  @Post(':id/offer-driver')
  async offerOrderToDriver(
    @Param('id') id: string,
    @Body() body: { driverId: string; driverName: string; distanceKm: number },
  ) {
    const orderId = parseInt(id, 10);
    const order = await this.ordersService.getOrderById(orderId);
    if (!order) {
      return { success: false, error: 'Orden no encontrada' };
    }

    if (order.status !== 'disponible') {
      return { success: false, error: 'La orden no está disponible' };
    }

    const result = await this.orderOfferService.startAdminOffer(
      orderId,
      body.driverId,
      body.driverName,
      body.distanceKm,
    );

    return { success: true, offer: result };
  }

  @Post(':id/unassign')
  async unassignOrder(@CurrentUser() adminId: string, @Param('id') id: string) {
    const orderId = parseInt(id, 10);
    try {
      const result = await this.ordersService.unassignOrder(orderId, adminId);
      return { success: true, order: result };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudo desasignar la orden';
      return { success: false, error: message };
    }
  }
}