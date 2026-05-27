import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../common/current-user.decorator';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import { WalletTopupDto } from './wallet.dto';
import { WalletService } from './wallet.service';

/**
 * Controlador de wallet (Fase 9).
 *
 * Seguridad:
 * - Requiere sesión Better Auth (`req.session`).
 * - Permite a admin/cliente/repartidor consultar su wallet (saldo e historial).
 *
 * Referencias:
 * - SPEC-017: Wallet de Créditos
 */
@Controller('wallet')
@UseGuards(RolesGuard)
@Roles('admin', 'cliente', 'repartidor')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  /**
   * Retorna el saldo actual en créditos del usuario autenticado.
   *
   * Referencia: SPEC-017 RF-002.
   */
  @Get('balance')
  async getBalance(@CurrentUser() userId: string) {
    const balance = await this.walletService.getBalance(userId);
    return { balance };
  }

  /**
   * Lista el historial de transacciones del usuario autenticado.
   *
   * Referencia: SPEC-017 RF-003.
   */
  @Get('transactions')
  async listTransactions(
    @CurrentUser() userId: string,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset: number,
  ) {
    return this.walletService.listTransactions(userId, { limit, offset });
  }

  /**
   * Recarga créditos usando paquetes predefinidos (MVP).
   *
   * Nota:
   * - Este endpoint simula el pago (no integra pasarela) y acredita créditos.
   * - Para compras mock, provider y providerTransactionId son opcionales.
   * - Si no se proporcionan, se usan valores por defecto (mock + UUID generado).
   *
   * Referencia: SPEC-017 RF-001.
   */
  @Post('topup')
  async topup(@CurrentUser() userId: string, @Body() dto: WalletTopupDto) {
    return this.walletService.topup(
      userId,
      dto.packageCredits,
      dto.provider ?? 'mock',
      dto.providerTransactionId,
    );
  }
}
