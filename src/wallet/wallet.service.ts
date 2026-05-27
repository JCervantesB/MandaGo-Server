/**
 * WalletService - Fachada que re-exporta todos los servicios de wallet.
 * Mantiene compatibilidad con imports existentes.
 *
 * Servicios separados:
 * - WalletAccountService: operaciones de cuenta (getBalance, ensureAccount)
 * - WalletTransactionService: consultas de transacciones
 * - WalletChargesService: cargos y abonos atómicos
 * - WalletTopupService: recargas de crédito
 */
export * from './wallet-account.service';
export * from './wallet-transaction.service';
export * from './wallet-charges.service';
export * from './wallet-topup.service';

import { Injectable } from '@nestjs/common';
import { WalletAccountService } from './wallet-account.service';
import { WalletChargesService } from './wallet-charges.service';
import { WalletTopupService } from './wallet-topup.service';
import { WalletTransactionService } from './wallet-transaction.service';

type DatabaseTransaction = Parameters<Parameters<typeof import('../db').db.transaction>[0]>[0];

/**
 * @deprecated Usar los servicios separados directamente:
 * - WalletAccountService.getBalance()
 * - WalletTransactionService.listTransactions()
 * - WalletChargesService.chargeServiceFee()
 * - WalletTopupService.topup()
 *
 * Esta fachada delega a los servicios internos para mantener compatibilidad.
 */
@Injectable()
export class WalletService {
  constructor(
    private readonly accountService: WalletAccountService,
    private readonly transactionService: WalletTransactionService,
    private readonly chargesService: WalletChargesService,
    private readonly topupService: WalletTopupService,
  ) {}

  // Delegates to WalletAccountService
  async getBalance(userId: string) {
    return this.accountService.getBalance(userId);
  }

  async ensureAccount(client: any, userId: string) {
    return this.accountService.ensureAccount(client, userId);
  }

  // Delegates to WalletTransactionService
  async listTransactions(userId: string, opts?: { limit?: number; offset?: number }) {
    return this.transactionService.listTransactions(userId, opts);
  }

  async listAllTransactions(page = 1, limit = 20, search?: string) {
    return this.transactionService.listAllTransactions(page, limit, search);
  }

  // Delegates to WalletChargesService
  async chargeServiceFee(
    dbTransaction: DatabaseTransaction,
    input: {
      orderId: number;
      clienteId: string;
      serviceFeeCredits: number;
      platformMarginCredits: number;
    },
  ) {
    return this.chargesService.chargeServiceFee(dbTransaction, input);
  }

  async chargeAcceptanceFee(
    dbTransaction: DatabaseTransaction,
    input: { orderId: number; driverId: string; feeCredits: number },
  ) {
    return this.chargesService.chargeAcceptanceFee(dbTransaction, input);
  }

  async creditDeliveryEarning(
    dbTransaction: DatabaseTransaction,
    input: { orderId: number; driverId: string; earningCredits: number },
  ) {
    return this.chargesService.creditDeliveryEarning(dbTransaction, input);
  }

  async refundCancellation(dbTransaction: DatabaseTransaction, orderId: number) {
    return this.chargesService.refundCancellation(dbTransaction, orderId);
  }

  // Delegates to WalletTopupService
  async topup(userId: string, packageCredits: number, provider?: string, providerTransactionId?: string) {
    return this.topupService.topup(userId, packageCredits, provider, providerTransactionId);
  }
}