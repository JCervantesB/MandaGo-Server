import { Injectable, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { orders, serviceFees, productPayments, settlementRecords, orderAddresses, orderStatusHistory, orderEvents } from '../db/schema';
import { WalletService } from '../wallet/wallet.service';

@Injectable()
export class OrderCreationService {
  constructor(private readonly walletService: WalletService) {}

  async getServiceFeeCredits(priority: string): Promise<{ credits: number; operationFee: number }> {
    const [fee] = await db
      .select({ credits: serviceFees.credits, operationFee: serviceFees.operationFee })
      .from(serviceFees)
      .where(eq(serviceFees.priority, priority));
    return fee ?? { credits: 5, operationFee: 5 };
  }

  async createOrder(userId: string, dto: any) {
    const productPaymentMode =
      dto.productPaymentMode ??
      (dto.productType === 'contra_entrega' ? 'cod' : 'sin_cobro');

    const productAmountMxn =
      productPaymentMode === 'sin_cobro'
        ? undefined
        : typeof dto.productAmountMxn === 'number'
          ? dto.productAmountMxn
          : parseFloat(String(dto.productAmountMxn));

    const productoEstado =
      productPaymentMode === 'cod' && typeof productAmountMxn === 'number'
        ? 'pendiente_cobro'
        : 'sin_costo';

    const productoMonto =
      productPaymentMode === 'cod' && typeof productAmountMxn === 'number'
        ? String(productAmountMxn)
        : undefined;

    const productCollectionStatus =
      productPaymentMode === 'cod' && typeof productAmountMxn === 'number'
        ? 'pendiente'
        : productPaymentMode === 'sin_cobro'
          ? 'no_aplica'
          : 'cobrado';

    const settlementStatus =
      productPaymentMode === 'cod' && typeof productAmountMxn === 'number'
        ? 'pendiente'
        : 'no_aplica';

    const generatePublicId = (): string => {
      return Math.floor(10000000 + Math.random() * 90000000).toString();
    };

    return db.transaction(async (dbTransaction) => {
      const publicId = generatePublicId();
      const [created] = await dbTransaction
        .insert(orders)
        .values({
          publicId,
          userId,
          originAddress: dto.originAddress,
          originLat: String(dto.originLat),
          originLng: String(dto.originLng),
          destAddress: dto.destAddress,
          destLat: String(dto.destLat),
          destLng: String(dto.destLng),
          destName: dto.destName,
          destPhone: dto.destPhone,
          packageDescription: dto.packageDescription,
          packageSize: dto.packageSize,
          packageWeight: dto.packageWeight,
          packageDimensions: dto.packageDimensions,
          priority: dto.priority,
          productoMonto,
          productoEstado,
          productAmountMxn,
          productPaymentMode,
          productCollectionStatus,
          settlementStatus,
          status: 'creado',
          updatedAt: new Date(),
        })
        .returning();

      if (!created) {
        throw new NotFoundException('No se pudo crear la orden');
      }

      const serviceFee = await this.getServiceFeeCredits(dto.priority ?? 'normal');
      const platformMarginCredits = Math.round(serviceFee.operationFee * 0.3);

      await this.walletService.chargeServiceFee(dbTransaction, {
        orderId: created.id,
        clienteId: userId,
        serviceFeeCredits: serviceFee.credits,
        platformMarginCredits,
      });

      await dbTransaction.insert(productPayments).values({
        orderId: created.id,
        mode: productPaymentMode,
        amountMxn: productAmountMxn,
      });

      if (productPaymentMode === 'cod' && typeof productAmountMxn === 'number') {
        await dbTransaction.insert(settlementRecords).values({
          orderId: created.id,
          status: 'pendiente',
          expectedAmountMxn: productAmountMxn,
          updatedAt: new Date(),
        });
      }

      await dbTransaction.insert(orderAddresses).values([
        {
          orderId: created.id,
          type: 'origen',
          address: dto.originAddress,
          lat: String(dto.originLat),
          lng: String(dto.originLng),
        },
        {
          orderId: created.id,
          type: 'destino',
          address: dto.destAddress,
          lat: String(dto.destLat),
          lng: String(dto.destLng),
          contactName: dto.destName,
          contactPhone: dto.destPhone,
        },
      ]);

      await dbTransaction.insert(orderStatusHistory).values({
        orderId: created.id,
        fromStatus: null,
        toStatus: 'creado',
        changedByUserId: userId,
      });

      await dbTransaction.insert(orderEvents).values({
        orderId: created.id,
        evento: 'orden_creada',
        estadoAnterior: null,
        estadoNuevo: 'creado',
        userId,
      });

      return created;
    });
  }
}