import { Injectable } from '@nestjs/common';
import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '../db';
import { creditTopups, user, walletTransactions } from '../db/schema';

/**
 * Servicio para consultar transacciones del wallet.
 */
@Injectable()
export class WalletTransactionService {
  /** Lista las transacciones del wallet (ledger) para el usuario. */
  async listTransactions(
    userId: string,
    opts?: { limit?: number; offset?: number },
  ) {
    const limit = Math.min(Math.max(opts?.limit ?? 50, 1), 200);
    const offset = Math.max(opts?.offset ?? 0, 0);

    return db
      .select()
      .from(walletTransactions)
      .where(eq(walletTransactions.userId, userId))
      .orderBy(desc(walletTransactions.createdAt))
      .limit(limit)
      .offset(offset);
  }

  /** Lista todas las transacciones con paginación y búsqueda (admin). */
  async listAllTransactions(page = 1, limit = 20, search?: string) {
    const offset = (page - 1) * limit;

    let query = db
      .select({
        id: walletTransactions.id,
        userId: walletTransactions.userId,
        tipo: walletTransactions.tipo,
        monto: walletTransactions.monto,
        orderId: walletTransactions.orderId,
        providerTransactionId: creditTopups.providerTransactionId,
        createdAt: walletTransactions.createdAt,
        userName: user.name,
        userEmail: user.email,
      })
      .from(walletTransactions)
      .leftJoin(user, eq(walletTransactions.userId, user.id))
      .leftJoin(
        creditTopups,
        and(
          eq(walletTransactions.userId, creditTopups.userId),
          eq(walletTransactions.monto, creditTopups.packageCredits),
          eq(walletTransactions.tipo, 'topup')
        )
      )
      .$dynamic();

    if (search) {
      query = query.where(
        sql`(${user.name} ILIKE ${'%' + search + '%'} OR ${user.email} ILIKE ${'%' + search + '%'})`
      ) as typeof query;
    }

    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(walletTransactions)
      .leftJoin(user, eq(walletTransactions.userId, user.id));

    const total = Number(countResult[0]?.count ?? 0);
    const totalPages = Math.ceil(total / limit);

    const rows = await query
      .orderBy(desc(walletTransactions.createdAt))
      .limit(limit)
      .offset(offset);

    return { data: rows, total, page, limit, totalPages };
  }
}