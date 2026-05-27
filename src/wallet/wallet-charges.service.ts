import { ConflictException, Injectable } from '@nestjs/common';
import { and, desc, eq, gte, sql } from 'drizzle-orm';
import { db } from '../db';
import {
  driverEarnings,
  orderCharges,
  walletAccounts,
  walletTransactions,
} from '../db/schema';

type DatabaseTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Servicio para cargos y abonos atómicos del wallet.
 * Todos los métodos operan dentro de una transacción existente.
 */
@Injectable()
export class WalletChargesService {
  private async ensureAccount(client: DatabaseTransaction, userId: string) {
    await client
      .insert(walletAccounts)
      .values({ userId, updatedAt: new Date() })
      .onConflictDoNothing({ target: walletAccounts.userId });
  }

  /**
   * Aplica el cargo fijo por creación de orden al cliente.
   *
   * Reglas:
   * - Debe verificar saldo ≥ serviceFeeCredits.
   * - Debe registrar ledger en `wallet_transactions` y auditoría en `order_charges`.
   * - Debe ser idempotente por orden (si ya existe el cargo, no repite).
   */
  async chargeServiceFee(
    dbTransaction: DatabaseTransaction,
    input: {
      orderId: number;
      clienteId: string;
      serviceFeeCredits: number;
      platformMarginCredits: number;
    },
  ) {
    const [existing] = await dbTransaction
      .select({ id: orderCharges.id })
      .from(orderCharges)
      .where(
        and(
          eq(orderCharges.orderId, input.orderId),
          eq(orderCharges.type, 'service_charge'),
          eq(orderCharges.actor, 'cliente'),
        ),
      );
    if (existing) return;

    await this.ensureAccount(dbTransaction, input.clienteId);

    const [updatedAccount] = await dbTransaction
      .update(walletAccounts)
      .set({
        balance: sql`${walletAccounts.balance} - ${input.serviceFeeCredits}`,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(walletAccounts.userId, input.clienteId),
          gte(walletAccounts.balance, input.serviceFeeCredits),
        ),
      )
      .returning({ balance: walletAccounts.balance });

    if (!updatedAccount) {
      throw new ConflictException('Saldo insuficiente');
    }

    await dbTransaction.insert(walletTransactions).values({
      userId: input.clienteId,
      tipo: 'service_charge',
      monto: -input.serviceFeeCredits,
      orderId: input.orderId,
    });

    await dbTransaction.insert(orderCharges).values([
      {
        orderId: input.orderId,
        type: 'service_charge',
        actor: 'cliente',
        actorUserId: input.clienteId,
        amount: -input.serviceFeeCredits,
      },
      {
        orderId: input.orderId,
        type: 'platform_margin',
        actor: 'platform',
        actorUserId: null,
        amount: input.platformMarginCredits,
      },
    ]);
  }

  /**
   * Aplica el cargo por aceptación de orden al repartidor.
   *
   * Reglas:
   * - Debe verificar saldo ≥ feeCredits.
   * - Debe registrar ledger en `wallet_transactions` y auditoría en `order_charges`.
   * - Debe ser único por orden (si ya existe el cargo, no repite).
   */
  async chargeAcceptanceFee(
    dbTransaction: DatabaseTransaction,
    input: { orderId: number; driverId: string; feeCredits: number },
  ) {
    console.log(`[chargeAcceptanceFee] Starting: orderId=${input.orderId}, driverId=${input.driverId}, fee=${input.feeCredits}`);

    const [existing] = await dbTransaction
      .select({ id: orderCharges.id })
      .from(orderCharges)
      .where(
        and(
          eq(orderCharges.orderId, input.orderId),
          eq(orderCharges.type, 'acceptance_fee'),
          eq(orderCharges.actor, 'repartidor'),
        ),
      );
    if (existing) {
      console.log(`[chargeAcceptanceFee] Fee already charged, skipping`);
      return;
    }

    console.log(`[chargeAcceptanceFee] Ensuring account exists for driver ${input.driverId}`);
    await this.ensureAccount(dbTransaction, input.driverId);

    const [account] = await dbTransaction
      .select({ balance: walletAccounts.balance })
      .from(walletAccounts)
      .where(eq(walletAccounts.userId, input.driverId));
    console.log(`[chargeAcceptanceFee] Current balance: ${account?.balance}`);

    const [updatedAccount] = await dbTransaction
      .update(walletAccounts)
      .set({
        balance: sql`${walletAccounts.balance} - ${input.feeCredits}`,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(walletAccounts.userId, input.driverId),
          gte(walletAccounts.balance, input.feeCredits),
        ),
      )
      .returning({ balance: walletAccounts.balance });

    if (!updatedAccount) {
      console.log(`[chargeAcceptanceFee] Insufficient balance or account not found`);
      throw new ConflictException('Saldo insuficiente');
    }

    console.log(`[chargeAcceptanceFee] New balance: ${updatedAccount.balance}`);

    await dbTransaction.insert(walletTransactions).values({
      userId: input.driverId,
      tipo: 'acceptance_fee',
      monto: -input.feeCredits,
      orderId: input.orderId,
    });

    await dbTransaction.insert(orderCharges).values({
      orderId: input.orderId,
      type: 'acceptance_fee',
      actor: 'repartidor',
      actorUserId: input.driverId,
      amount: -input.feeCredits,
    });

    console.log(`[chargeAcceptanceFee] Completed successfully`);
  }

  /**
   * Acredita la ganancia del repartidor al completar la entrega.
   *
   * Reglas:
   * - Debe registrar ledger en `wallet_transactions` y auditoría en `order_charges`.
   * - Debe registrar `driver_earnings` para reportes/liquidación mínima.
   * - Debe ser único por orden (si ya existe el abono, no repite).
   */
  async creditDeliveryEarning(
    dbTransaction: DatabaseTransaction,
    input: { orderId: number; driverId: string; earningCredits: number },
  ) {
    const [existing] = await dbTransaction
      .select({ id: orderCharges.id })
      .from(orderCharges)
      .where(
        and(
          eq(orderCharges.orderId, input.orderId),
          eq(orderCharges.type, 'delivery_earning'),
          eq(orderCharges.actor, 'repartidor'),
        ),
      );
    if (existing) return;

    await this.ensureAccount(dbTransaction, input.driverId);

    await dbTransaction
      .update(walletAccounts)
      .set({
        balance: sql`${walletAccounts.balance} + ${input.earningCredits}`,
        updatedAt: new Date(),
      })
      .where(eq(walletAccounts.userId, input.driverId));

    await dbTransaction.insert(walletTransactions).values({
      userId: input.driverId,
      tipo: 'delivery_earning',
      monto: input.earningCredits,
      orderId: input.orderId,
    });

    await dbTransaction.insert(orderCharges).values({
      orderId: input.orderId,
      type: 'delivery_earning',
      actor: 'repartidor',
      actorUserId: input.driverId,
      amount: input.earningCredits,
    });

    await dbTransaction.insert(driverEarnings).values({
      orderId: input.orderId,
      driverId: input.driverId,
      credits: input.earningCredits,
    });
  }

  /**
   * Revierte cargos aplicados a una orden cuando ésta se cancela.
   *
   * Reglas:
   * - Reembolsa al cliente el `service_charge` si existe.
   * - Reembolsa al repartidor el `acceptance_fee` si existe.
   * - Registra el reembolso en `wallet_transactions` (tipo refund) y `order_charges` (type refund).
   * - Debe ser único por actor (si ya existe refund, no repite).
   */
  async refundCancellation(dbTransaction: DatabaseTransaction, orderId: number) {
    const charges = await dbTransaction
      .select({
        id: orderCharges.id,
        type: orderCharges.type,
        actor: orderCharges.actor,
        actorUserId: orderCharges.actorUserId,
        amount: orderCharges.amount,
      })
      .from(orderCharges)
      .where(eq(orderCharges.orderId, orderId));

    const hasRefund = (actor: 'cliente' | 'repartidor' | 'platform') =>
      charges.some((charge) => charge.type === 'refund' && charge.actor === actor);

    const serviceCharge = charges.find(
      (charge) => charge.type === 'service_charge' && charge.actor === 'cliente',
    );
    if (
      serviceCharge &&
      serviceCharge.actorUserId &&
      !hasRefund('cliente') &&
      serviceCharge.amount < 0
    ) {
      const refundAmount = -serviceCharge.amount;
      await this.ensureAccount(dbTransaction, serviceCharge.actorUserId);

      await dbTransaction
        .update(walletAccounts)
        .set({
          balance: sql`${walletAccounts.balance} + ${refundAmount}`,
          updatedAt: new Date(),
        })
        .where(eq(walletAccounts.userId, serviceCharge.actorUserId));

      await dbTransaction.insert(walletTransactions).values({
        userId: serviceCharge.actorUserId,
        tipo: 'refund',
        monto: refundAmount,
        orderId,
      });

      await dbTransaction.insert(orderCharges).values({
        orderId,
        type: 'refund',
        actor: 'cliente',
        actorUserId: serviceCharge.actorUserId,
        amount: refundAmount,
      });
    }

    const acceptanceFee = charges.find(
      (charge) => charge.type === 'acceptance_fee' && charge.actor === 'repartidor',
    );
    if (
      acceptanceFee &&
      acceptanceFee.actorUserId &&
      !hasRefund('repartidor') &&
      acceptanceFee.amount < 0
    ) {
      const refundAmount = -acceptanceFee.amount;
      await this.ensureAccount(dbTransaction, acceptanceFee.actorUserId);

      await dbTransaction
        .update(walletAccounts)
        .set({
          balance: sql`${walletAccounts.balance} + ${refundAmount}`,
          updatedAt: new Date(),
        })
        .where(eq(walletAccounts.userId, acceptanceFee.actorUserId));

      await dbTransaction.insert(walletTransactions).values({
        userId: acceptanceFee.actorUserId,
        tipo: 'refund',
        monto: refundAmount,
        orderId,
      });

      await dbTransaction.insert(orderCharges).values({
        orderId,
        type: 'refund',
        actor: 'repartidor',
        actorUserId: acceptanceFee.actorUserId,
        amount: refundAmount,
      });
    }

    const platformMargin = charges.find(
      (charge) => charge.type === 'platform_margin' && charge.actor === 'platform',
    );
    if (platformMargin && !hasRefund('platform') && platformMargin.amount > 0) {
      await dbTransaction.insert(orderCharges).values({
        orderId,
        type: 'refund',
        actor: 'platform',
        actorUserId: null,
        amount: -platformMargin.amount,
      });
    }
  }
}