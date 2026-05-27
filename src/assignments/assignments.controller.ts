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
import { AssignmentsService } from './assignments.service';
import { CreateAssignmentDto, ListAssignmentsDto } from './assignments.dto';

/**
 * Controlador de asignaciones (Fase 5).
 *
 * Responsabilidades:
 * - Admin: asignar manualmente órdenes a repartidores y listar asignaciones.
 * - Repartidor: aceptar o rechazar una asignación propia.
 *
 * Seguridad:
 * - Usa RolesGuard + @Roles() para separar operaciones por rol.
 */
@Controller('assignments')
@UseGuards(RolesGuard)
export class AssignmentsController {
  constructor(private readonly assignmentsService: AssignmentsService) {}

  /**
   * Asignación manual de una orden a un repartidor (admin).
   */
  @Post()
  @Roles('admin')
  async assignOrder(@CurrentUser() adminId: string, @Body() dto: CreateAssignmentDto) {
    return this.assignmentsService.assignOrder(dto, adminId);
  }

  /**
   * Lista asignaciones con filtros (admin).
   */
  @Get()
  @Roles('admin')
  async list(@Query() query: ListAssignmentsDto) {
    return this.assignmentsService.listAssignments({
      driverId: query.driverId,
      orderId: query.orderId,
      status: query.status,
    });
  }

  /**
   * Acepta una asignación (repartidor).
   */
  @Post(':orderId/accept')
  @Roles('repartidor')
  async accept(
    @CurrentUser() driverId: string,
    @Param('orderId', ParseIntPipe) orderId: number,
  ) {
    return this.assignmentsService.acceptAssignment(orderId, driverId);
  }

  /**
   * Rechaza una asignación (repartidor).
   */
  @Post(':orderId/reject')
  @Roles('repartidor')
  async reject(
    @CurrentUser() driverId: string,
    @Param('orderId', ParseIntPipe) orderId: number,
  ) {
    return this.assignmentsService.rejectAssignment(orderId, driverId);
  }
}
