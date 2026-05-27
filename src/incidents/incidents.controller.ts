import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import { CreateIncidentDto, ResolveIncidentDto } from './incidents.dto';
import { IncidentsService } from './incidents.service';

/**
 * Archivo: incidents.controller
 *
 * Propósito:
 * - Exponer endpoints HTTP para el dominio de incidencias.
 *
 * Responsabilidad dentro de la arquitectura:
 * - Aplicar autorización por rol con RolesGuard + @Roles().
 * - Delegar reglas y persistencia al servicio (IncidentsService).
 *
 * Referencias:
 * - SPEC-007: Catálogo de Incidencias
 * - SPEC-022: API RESTful con NestJS
 */
@Controller('incidents')
@UseGuards(RolesGuard)
export class IncidentsController {
  constructor(private readonly incidentsService: IncidentsService) {}

  /**
   * Extrae credenciales mínimas (userId + role) desde la sesión de Better Auth.
   *
   * @throws UnauthorizedException si no hay sesión activa.
   */
  private getAuthFromRequest(req: Request) {
    const session = (req as unknown as { session?: unknown }).session;
    const sessionObj =
      typeof session === 'object' && session
        ? (session as Record<string, unknown>)
        : undefined;
    const userObj = sessionObj?.user;
    const user =
      typeof userObj === 'object' && userObj
        ? (userObj as Record<string, unknown>)
        : undefined;

    const userId = typeof user?.id === 'string' ? user.id : undefined;
    const role =
      typeof user?.role === 'string'
        ? user.role
        : typeof sessionObj?.role === 'string'
          ? sessionObj.role
          : undefined;

    if (!userId || !role) {
      throw new UnauthorizedException('No se encontró una sesión activa');
    }

    return { userId, role };
  }

  /**
   * Retorna el catálogo predefinido de incidencias.
   */
  @Get('catalog')
  @Roles('admin', 'cliente', 'repartidor')
  getCatalog() {
    return this.incidentsService.getCatalog();
  }

  /**
   * Lista incidencias (admin).
   *
   * Filtros:
   * - `orderId`: filtra por orden
   * - `status`: filtra por estado de incidencia
   */
  @Get()
  @Roles('admin')
  async listForAdmin(
    @Query('orderId') orderIdRaw?: string,
    @Query('status') status?: 'abierta' | 'en_proceso' | 'resuelta',
  ) {
    const orderId = orderIdRaw ? Number(orderIdRaw) : undefined;
    return this.incidentsService.listForAdmin({ orderId, status });
  }

  /**
   * Obtiene detalle de una incidencia por ID (admin).
   */
  @Get(':id')
  @Roles('admin', 'cliente', 'repartidor')
  async getById(@Param('id', ParseIntPipe) id: number) {
    const result = await this.incidentsService.getById(id);
    if (!result) {
      throw new NotFoundException('Incidencia no encontrada');
    }
    return result;
  }

  @Get('client/list')
  @Roles('cliente')
  async listForClient(@Req() req: Request) {
    const { userId } = this.getAuthFromRequest(req);
    return this.incidentsService.listForClient(userId);
  }

  @Get('driver/list')
  @Roles('repartidor')
  async listForDriver(@Req() req: Request) {
    const { userId } = this.getAuthFromRequest(req);
    return this.incidentsService.listForDriver(userId);
  }

  @Get('order/:orderId/open')
  @Roles('admin', 'cliente', 'repartidor')
  async getOpenIncidentForOrder(@Param('orderId', ParseIntPipe) orderId: number) {
    return this.incidentsService.getOpenIncidentForOrder(orderId);
  }

  /**
   * Crea una incidencia (cliente o repartidor).
   *
   * Nota:
   * - Valida ownership/asignación en el servicio.
   * - Puede adjuntar evidencia (base64) opcional.
   */
  @Post()
  @Roles('cliente', 'repartidor')
  async create(@Req() req: Request, @Body() dto: CreateIncidentDto) {
    const { userId, role } = this.getAuthFromRequest(req);
    return this.incidentsService.createIncident(
      { id: userId, role: role as 'cliente' | 'repartidor' },
      dto,
    );
  }

  /**
   * Resuelve una incidencia (admin).
   *
   * Nota:
   * - Permite opcionalmente mover la orden desde `incidencia` a un estado permitido.
   */
  @Patch(':id/resolve')
  @Roles('admin', 'cliente')
  async resolve(
    @Req() req: Request,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ResolveIncidentDto,
  ) {
    const { userId } = this.getAuthFromRequest(req);
    return this.incidentsService.resolveIncident(userId, id, dto);
  }
}
