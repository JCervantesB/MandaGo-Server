import {
  Body,
  Controller,
  Delete,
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
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './orders.dto';

/**
 * Archivo: OrdersController
 *
 * Propósito:
 * - Exponer endpoints del dominio de órdenes (envíos) para la app operativa.
 *
 * Seguridad:
 * - El middleware de sesión adjunta `req.session` con Better Auth.
 * - RolesGuard restringe el acceso a rol `cliente` para este módulo.
 */

/**
 * Controlador de órdenes (envíos) para la app operativa.
 *
 * Seguridad:
 * - Por ahora, este controlador permite a un usuario con rol `cliente`:
 *   - Crear una orden.
 *   - Listar sus órdenes.
 *   - Consultar el detalle de una orden propia.
 */
@Controller('orders')
@UseGuards(RolesGuard)
@Roles('cliente')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  /**
   * Crea una orden.
   */
  @Post()
  async create(@CurrentUser() userId: string, @Body() dto: CreateOrderDto) {
    return this.ordersService.createOrder(userId, dto);
  }

  /**
   * Lista órdenes propias con paginación.
   */
  @Get()
  async list(
    @CurrentUser() userId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 5;
    return this.ordersService.listOrdersForUser(userId, pageNum, limitNum, status);
  }

  /**
   * Detalle de una orden propia.
   */
  @Get(':id')
  async getById(@CurrentUser() userId: string, @Param('id', ParseIntPipe) id: number) {
    return this.ordersService.getOrderForUser(id, userId);
  }

  /**
   * Publica una orden (la hace disponible para repartidores).
   * Solo el cliente propietario puede publicar su orden.
   * La orden debe estar en estado `creado`.
   */
  @Post(':id/publish')
  async publishOrder(@CurrentUser() userId: string, @Param('id', ParseIntPipe) id: number) {
    return this.ordersService.publishOrder(id, userId);
  }

  /**
   * Cancela una orden del cliente.
   * Solo puede cancelar si la orden está en estado `creado` o `disponible`.
   * Reembolsa el cargo de servicio inmediatamente.
   */
  @Delete(':id')
  async cancelOrder(@CurrentUser() userId: string, @Param('id', ParseIntPipe) id: number) {
    return this.ordersService.cancelOrderByClient(id, userId);
  }

  @Get('customer/stats')
  async getCustomerStats(@CurrentUser() userId: string) {
    return this.ordersService.getCustomerStats(userId);
  }
}
