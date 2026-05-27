import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { ProfilesService } from './profiles.service';
import {
  CreateDriverProfileDto,
  CreateCustomerProfileDto,
  UpdateDriverProfileDto,
  UpdateCustomerProfileDto,
} from './profiles.dto';

/**
 * Archivo: ProfilesController
 *
 * Propósito:
 * - Exponer endpoints CRUD administrativos para perfiles operativos.
 *
 * Responsabilidad dentro de la arquitectura:
 * - Este controlador representa la capa HTTP del dominio "perfiles".
 * - Un perfil separa identidad/autenticación (tabla `user`) de datos operativos por rol:
 *   - `customer_profiles`: datos para operación del cliente.
 *   - `driver_profiles`: datos del repartidor y estado de disponibilidad.
 *
 * Seguridad:
 * - Todas las rutas requieren rol `admin` (SPEC-003) y usan RolesGuard.
 */
@Controller()
@UseGuards(RolesGuard)
@Roles('admin')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  /**
   * Lista perfiles de cliente.
   *
   * @param userId Opcional: filtra por `userId`.
   * @returns Lista de customer profiles.
   */
  @Get('customer-profiles')
  async listCustomerProfiles(@Query('userId') userId?: string) {
    return this.profilesService.listCustomerProfiles(userId);
  }

  /**
   * Obtiene un customer profile por id.
   *
   * @param id Identificador numérico del perfil.
   * @returns Customer profile.
   */
  @Get('customer-profiles/:id')
  async getCustomerProfile(@Param('id') id: string) {
    return this.profilesService.getCustomerProfileById(Number(id));
  }

  /**
   * Crea un customer profile asociado a un usuario.
   *
   * @param dto Datos del perfil.
   * @returns Customer profile creado.
   */
  @Post('customer-profiles')
  async createCustomerProfile(@Body() dto: CreateCustomerProfileDto) {
    return this.profilesService.createCustomerProfile(dto);
  }

  /**
   * Actualiza un customer profile.
   *
   * @param id Identificador numérico del perfil.
   * @param dto Campos a actualizar.
   * @returns Customer profile actualizado.
   */
  @Patch('customer-profiles/:id')
  async updateCustomerProfile(
    @Param('id') id: string,
    @Body() dto: UpdateCustomerProfileDto,
  ) {
    return this.profilesService.updateCustomerProfile(Number(id), dto);
  }

  /**
   * Elimina un customer profile.
   *
   * Convención REST (SPEC-022):
   * - DELETE /customer-profiles/:id → eliminar
   *
   * @param id Identificador numérico del perfil.
   */
  @Delete('customer-profiles/:id')
  @HttpCode(204)
  async deleteCustomerProfile(@Param('id') id: string) {
    await this.profilesService.deleteCustomerProfile(Number(id));
  }

  /**
   * Lista perfiles de repartidor.
   *
   * @param userId Opcional: filtra por `userId`.
   * @returns Lista de driver profiles.
   */
  @Get('driver-profiles')
  async listDriverProfiles(@Query('userId') userId?: string) {
    return this.profilesService.listDriverProfiles(userId);
  }

  /**
   * Obtiene un driver profile por id.
   *
   * @param id Identificador numérico del perfil.
   * @returns Driver profile.
   */
  @Get('driver-profiles/:id')
  async getDriverProfile(@Param('id') id: string) {
    return this.profilesService.getDriverProfileById(Number(id));
  }

  /**
   * Crea un driver profile asociado a un usuario.
   *
   * @param dto Datos del perfil.
   * @returns Driver profile creado.
   */
  @Post('driver-profiles')
  async createDriverProfile(@Body() dto: CreateDriverProfileDto) {
    return this.profilesService.createDriverProfile(dto);
  }

  /**
   * Actualiza un driver profile.
   *
   * @param id Identificador numérico del perfil.
   * @param dto Campos a actualizar.
   * @returns Driver profile actualizado.
   */
  @Patch('driver-profiles/:id')
  async updateDriverProfile(
    @Param('id') id: string,
    @Body() dto: UpdateDriverProfileDto,
  ) {
    return this.profilesService.updateDriverProfile(Number(id), dto);
  }

  /**
   * Elimina un driver profile.
   *
   * Convención REST (SPEC-022):
   * - DELETE /driver-profiles/:id → eliminar
   *
   * @param id Identificador numérico del perfil.
   */
  @Delete('driver-profiles/:id')
  @HttpCode(204)
  async deleteDriverProfile(@Param('id') id: string) {
    await this.profilesService.deleteDriverProfile(Number(id));
  }
}