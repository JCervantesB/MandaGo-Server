import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { walletAccounts } from '../db/schema';

type DatabaseTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
type DatabaseClient = typeof db | DatabaseTransaction;

/**
 * Servicio para operaciones de cuenta wallet.
 * Mantiene el saldo y garantiza existencia de cuentas.
 */
@Injectable()
export class WalletAccountService {
  /**
   * Garantiza que exista una cuenta wallet para el usuario.
   * - Se crea con balance 0 si no existe.
   */
  async ensureAccount(client: DatabaseClient, userId: string) {
    await client
      .insert(walletAccounts)
      .values({ userId, updatedAt: new Date() })
      .onConflictDoNothing({ target: walletAccounts.userId });
  }

  /** Obtiene el saldo en créditos del usuario. */
  async getBalance(userId: string): Promise<number> {
    await this.ensureAccount(db, userId);
    const [row] = await db
      .select({ balance: walletAccounts.balance })
      .from(walletAccounts)
      .where(eq(walletAccounts.userId, userId));
    return row?.balance ?? 0;
  }
}