import {
  Body,
  Controller,
  Get,
  Patch,
  Param,
  Query,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

/**
 * DTO: Alta administrativa de cliente (operador).
 *
 * Nota:
 * - Corresponde a SPEC-002 RF-001.
 * - El sistema genera un password temporal (se retorna al admin).
 */
export class CreateClientByAdminDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsNotEmpty()
  street: string;

  @IsString()
  @IsOptional()
  streetNumber?: string;

  @IsString()
  @IsNotEmpty()
  postalCode: string;

  @IsString()
  @IsNotEmpty()
  colony: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  state: string;

  @IsString()
  @IsOptional()
  rfc?: string;

  @IsString()
  @IsOptional()
  businessName?: string;
}

/**
 * DTO: Alta administrativa de repartidor.
 *
 * Nota:
 * - Corresponde a SPEC-002 RF-002.
 * - La cuenta queda en estado `pendiente_verificacion`.
 * - Los documentos se guardan como URLs (si están disponibles al momento del alta).
 */
export class CreateDriverByAdminDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  ineUrl?: string;

  @IsString()
  @IsOptional()
  driverLicenseUrl?: string;

  @IsString()
  @IsOptional()
  vehiclePhotoUrl?: string;

  @IsString()
  @IsOptional()
  vehicleType?: string;

  /**
   * Documentos del repartidor (opcional).
   *
   * Nota:
   * - Si se envían `*Base64`, el backend los sube a UploadThing (SPEC-025) y persiste la URL.
   * - `*Url` sigue siendo soportado para compatibilidad (cuando la app ya tenga una URL).
   */

  @IsString()
  @IsOptional()
  ineBase64?: string;

  @IsString()
  @IsOptional()
  ineMimeType?: string;

  @IsString()
  @IsOptional()
  driverLicenseBase64?: string;

  @IsString()
  @IsOptional()
  driverLicenseMimeType?: string;

  @IsString()
  @IsOptional()
  vehicleInsuranceBase64?: string;

  @IsString()
  @IsOptional()
  vehicleInsuranceMimeType?: string;

  @IsString()
  @IsOptional()
  vehiclePhotoBase64?: string;

  @IsString()
  @IsOptional()
  vehiclePhotoMimeType?: string;
}

/**
 * Archivo: UsersController
 *
 * Propósito:
 * - Exponer endpoints administrativos para consultar y gestionar usuarios.
 *
 * Responsabilidad dentro de la arquitectura:
 * - Este controlador representa la “capa HTTP” del módulo de usuarios.
 * - Delegar el trabajo al servicio mantiene el controlador simple y testeable.
 *
 * Seguridad:
 * - Todas las rutas están protegidas por [RolesGuard](mandago/server/src/common/roles.guard.ts)
 *   y requieren `role = admin` (SPEC-003).
 */

/**
 * Controlador de gestión de usuarios para App Administrativa (SPEC-002).
 *
 * Permite al admin listar, crear, verificar y deshabilitar usuarios.
 * Todas las rutas requieren rol admin (SPEC-003).
 */
@Controller('users')
@UseGuards(RolesGuard)
@Roles('admin')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Lista todos los usuarios. Filtro opcional por rol.
   *
   * @param role Filtro opcional (`admin`, `cliente`, `repartidor`).
   * @returns Lista de usuarios.
   *
   * Ejemplo:
   * - GET `/api/users?role=repartidor`
   */
  @Get()
  async findAll(@Query('role') role?: string) {
    return this.usersService.findAll(role);
  }

  /**
   * Obtiene los clientes pendientes de onboarding.
   * @returns Lista de clientes con status 'pendiente_verificacion'
   */
  @Get('pending-onboarding')
  async getPendingOnboarding() {
    return this.usersService.getClientsPendingOnboarding();
  }

  /**
   * Obtiene los clientes pendientes con paginación.
   * Soporta filtro opcional por rol (cliente | repartidor).
   */
  @Get('pending-onboarding/paginated')
  async getPendingOnboardingPaginated(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Query('role') role?: string,
  ) {
    return this.usersService.getClientsPendingOnboardingPaginated(
      Number(page),
      Number(limit),
      role,
    );
  }

  /**
   * Obtiene los clientes activos (que ya pasaron onboarding).
   * @returns Lista de clientes con status 'activo'
   */
  @Get('active')
  async getActive() {
    return this.usersService.getClientsActive();
  }

  /**
   * Obtiene los clientes activos con paginación.
   * Soporta filtro opcional por rol (cliente | repartidor).
   */
  @Get('active/paginated')
  async getActivePaginated(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Query('role') role?: string,
  ) {
    return this.usersService.getClientsActivePaginated(Number(page), Number(limit), role);
  }

  /**
   * Obtiene los clientes deshabilitados con paginación.
   * Soporta filtro opcional por rol (cliente | repartidor).
   */
  @Get('disabled/paginated')
  async getDisabledPaginated(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Query('role') role?: string,
  ) {
    return this.usersService.getClientsDisabledPaginated(Number(page), Number(limit), role);
  }

  /**
   * Obtiene un usuario por ID.
   *
   * @param id Identificador del usuario (string).
   * @returns Usuario encontrado o `null`.
   */
  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.usersService.findById(id);
  }

  /**
   * Obtiene los detalles completos de un cliente, incluyendo su perfil.
   *
   * @param id Identificador del usuario.
   * @returns Detalles del cliente con customerProfile.
   */
  @Get(':id/details')
  async getClientDetails(@Param('id') id: string) {
    return this.usersService.getClientDetails(id);
  }

  /**
   * Actualiza el status de un usuario.
   *
   * @param id Identificador del usuario.
   * @param status Nuevo status ('activo' o 'deshabilitado').
   * @returns Usuario actualizado.
   */
  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.usersService.updateStatus(id, body.status as 'activo' | 'deshabilitado');
  }

  /**
   * Aprueba la cuenta de un usuario (cambia estado a 'activo').
   *
   * @param id Identificador del usuario.
   * @returns Usuario actualizado o `null`.
   */
  @Patch(':id/approve')
  async approve(@Param('id') id: string) {
    return this.usersService.updateStatus(id, 'activo');
  }

  /**
   * Deshabilita la cuenta de un usuario.
   *
   * @param id Identificador del usuario.
   * @returns Usuario actualizado o `null`.
   */
  @Patch(':id/disable')
  async disable(@Param('id') id: string) {
    return this.usersService.updateStatus(id, 'deshabilitado');
  }

  /**
   * Rechaza un usuario con motivo.
   *
   * @param id Identificador del usuario.
   * @param body Motivo del rechazo.
   * @returns Usuario actualizado.
   */
  @Patch(':id/reject')
  async reject(@Param('id') id: string, @Body() body: { reason: string }) {
    return this.usersService.rejectUser(id, body.reason);
  }

  /**
   * Crea un cliente desde la App Administrativa.
   *
   * SPEC-002 (RF-001):
   * - Admin ingresa: email, nombre, teléfono, dirección.
   * - El sistema genera password temporal.
   * - Cliente queda activo.
   */
  @Post('clients')
  async createClientByAdmin(@Body() dto: CreateClientByAdminDto) {
    return this.usersService.createClientByAdmin(dto);
  }

  /**
   * Crea un repartidor desde la App Administrativa.
   *
   * SPEC-002 (RF-002):
   * - Admin ingresa: email, nombre, teléfono.
   * - El sistema genera password temporal.
   * - Repartidor queda `pendiente_verificacion`.
   */
  @Post('drivers')
  async createDriverByAdmin(@Body() dto: CreateDriverByAdminDto) {
    return this.usersService.createDriverByAdmin(dto);
  }
}
