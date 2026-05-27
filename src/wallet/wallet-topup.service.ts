import { ConflictException, Injectable } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import { db } from '../db';
import { creditTopups, walletAccounts, walletTransactions } from '../db/schema';

type DatabaseTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

@Injectable()
export class WalletTopupService {
  /**
   * Paquetes de recarga permitidos.
   * Regla: 1 crédito = 1 MXN interno.
   */
  private readonly topupPackages: Record<number, number> = {
    100: 100,
    200: 200,
    500: 500,
  };

  private getTopupAmountMxnOrThrow(packageCredits: number) {
    const amountMxn = this.topupPackages[packageCredits];
    if (!amountMxn) {
      throw new ConflictException('Paquete de recarga inválido');
    }
    return amountMxn;
  }

  private async ensureAccount(client: DatabaseTransaction, userId: string) {
    await client
      .insert(walletAccounts)
      .values({ userId, updatedAt: new Date() })
      .onConflictDoNothing({ target: walletAccounts.userId });
  }

  /**
   * Acredita un paquete de recarga y registra el movimiento.
   *
   * Nota:
   * - MVP: no integra pasarela; acredita directo.
   */
  async topup(userId: string, packageCredits: number, provider = 'mock', providerTransactionId?: string) {
    const amountMxn = this.getTopupAmountMxnOrThrow(packageCredits);

    const transactionId = providerTransactionId ?? crypto.randomUUID();

    return db.transaction(async (dbTransaction) => {
      await this.ensureAccount(dbTransaction, userId);

      const [createdTopup] = await dbTransaction
        .insert(creditTopups)
        .values({
          userId,
          packageCredits,
          amountMxn,
          provider,
          providerTransactionId: transactionId,
        })
        .returning();

      await dbTransaction
        .update(walletAccounts)
        .set({
          balance: sql`${walletAccounts.balance} + ${packageCredits}`,
          updatedAt: new Date(),
        })
        .where(eq(walletAccounts.userId, userId));

      const [createdTransaction] = await dbTransaction
        .insert(walletTransactions)
        .values({ userId, tipo: 'topup', monto: packageCredits, providerTransactionId: transactionId })
        .returning();

      const [balanceRow] = await dbTransaction
        .select({ balance: walletAccounts.balance })
        .from(walletAccounts)
        .where(eq(walletAccounts.userId, userId));

      return {
        balance: balanceRow?.balance ?? 0,
        topup: createdTopup ?? null,
        transaction: createdTransaction ?? null,
      };
    });
  }
}