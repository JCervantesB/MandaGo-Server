import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../common/current-user.decorator';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import {
  OnboardingCompleteClientDto,
  OnboardingCompleteDriverDto,
  OnboardingSetupDto,
} from './onboarding.dto';
import { OnboardingService } from './onboarding.service';

/**
 * Controlador de onboarding (Fase 11.2).
 *
 * Seguridad:
 * - Requiere sesión activa (Better Auth).
 * - Permite a roles `cliente` y `repartidor` completar datos mínimos post-registro.
 */
@Controller('onboarding')
@UseGuards(RolesGuard)
@Roles('cliente', 'repartidor')
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  /**
   * Retorna el estado actual de onboarding/verificación para el usuario autenticado.
   *
   * Propósito:
   * - Permitir al cliente decidir si debe mostrar Onboarding o Home.
   *
   * @returns Estado mínimo del usuario (id, rol, status) o `null` si no existe.
   */
  @Get('status')
  async status(@CurrentUser() userId: string) {
    return this.onboardingService.getStatus(userId);
  }

  /**
   * Resuelve ciudad y colonias sugeridas a partir del código postal.
   *
   * Nota:
   * - Se usa para autocompletado en el formulario de dirección (app operativa).
   *
   * @param postalCode Código postal (5 dígitos).
   */
  @Get('postal-lookup')
  async postalLookup(@Query('postalCode') postalCode: string) {
    if (!/^\d{5}$/.test(postalCode ?? '')) {
      throw new BadRequestException('El código postal debe tener 5 dígitos');
    }
    return this.onboardingService.lookupPostalCode(postalCode);
  }

  @Post('complete/client')
  @Roles('cliente')
  /**
   * Completa el onboarding del cliente (operador) con datos fiscales mínimos.
   *
   * @param dto Datos requeridos del cliente (dirección, RFC, nombre comercial).
   */
  async completeClient(
    @CurrentUser() userId: string,
    @Body() dto: OnboardingCompleteClientDto,
  ) {
    return this.onboardingService.completeClientOnboarding(userId, dto);
  }

  @Post('complete/driver')
  @Roles('repartidor')
  /**
   * Completa el onboarding del repartidor con dirección y documentación requerida.
   *
   * @param dto Datos del repartidor (dirección + documentos en base64).
   */
  async completeDriver(
    @CurrentUser() userId: string,
    @Body() dto: OnboardingCompleteDriverDto,
  ) {
    return this.onboardingService.completeDriverOnboarding(userId, dto);
  }

  /**
   * Completa datos mínimos post-registro:
   * - rol
   * - teléfono
   * - nombre
   *
   * Referencias:
   * - SPEC-002 (registro público)
   * - Fase 11.2 (landing + registro)
   */
  @Post('setup')
  async setup(@CurrentUser() userId: string, @Body() dto: OnboardingSetupDto) {
    return this.onboardingService.setup(userId, dto);
  }
}
