import { eq } from 'drizzle-orm';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../db';
import { orderEvents, orderStatusHistory, orders, driverProfiles } from '../db/schema';
import { WalletService } from '../wallet/wallet.service';
import { TrackingGateway } from '../tracking/tracking.gateway';
import { uploadImageToCloudinary } from '../utils/cloudinary';
import type { OrderStatus } from './orders.dto';

export interface ConfirmDeliveryEvidenceDto {
  imageBase64: string;
  imageMimeType?: string;
  receiverName: string;
  receiverPhone?: string;
  receiverRelation?: string;
  notes?: string;
  productCollectedAmountMxn?: number;
  productCollectionEvidenceBase64?: string;
  productCollectionEvidenceMimeType?: string;
}

@Injectable()
export class OrderDeliveryService {
  constructor(
    private readonly walletService: WalletService,
    private readonly trackingGateway: TrackingGateway,
  ) {}

  async confirmDeliveryWithEvidence(
    orderId: number,
    driverId: string,
    dto: ConfirmDeliveryEvidenceDto,
  ) {
    console.log('[confirmDeliveryWithEvidence] Starting with orderId:', orderId, 'driverId:', driverId);
    console.log('[confirmDeliveryWithEvidence] dto.imageBase64 present:', !!dto.imageBase64);
    
    const [order] = await db
      .select({
        id: orders.id,
        status: orders.status,
        driverId: orders.driverId,
        productPaymentMode: orders.productPaymentMode,
        productAmountMxn: orders.productAmountMxn,
      })
      .from(orders)
      .where(eq(orders.id, orderId));

    if (!order) {
      console.log('[confirmDeliveryWithEvidence] Order not found');
      throw new NotFoundException('Orden no encontrada');
    }
    console.log('[confirmDeliveryWithEvidence] Order found:', order.status, 'driverId:', order.driverId);

    if (order.driverId !== driverId) {
      console.log('[confirmDeliveryWithEvidence] Driver mismatch. Order driver:', order.driverId, 'Request driver:', driverId);
      throw new NotFoundException('Orden no encontrada');
    }

    if (order.status !== 'en_entrega') {
      console.log('[confirmDeliveryWithEvidence] Invalid status:', order.status);
      throw new ConflictException(
        'Solo se puede confirmar la entrega cuando la orden está en estado en_entrega',
      );
    }

    let uploadResult: string;
    try {
      uploadResult = await uploadImageToCloudinary(
        dto.imageBase64,
        dto.imageMimeType,
        `mandago/orders/${orderId}/delivery`,
      );
      console.log('[confirmDeliveryWithEvidence] Upload result:', uploadResult);
    } catch (uploadErr) {
      console.error('[confirmDeliveryWithEvidence] Upload failed:', uploadErr);
      throw uploadErr;
    }

    console.log('[confirmDeliveryWithEvidence] About to calculate shouldCollectProduct...');
    console.log('[confirmDeliveryWithEvidence] order.productPaymentMode:', order.productPaymentMode);
    console.log('[confirmDeliveryWithEvidence] order.productAmountMxn:', order.productAmountMxn);

    console.log('[confirmDeliveryWithEvidence] shouldCollectProduct calculated: false (COD cash handled by driver, no evidence needed)');

    const collectedAmountMxn: number | null = null;

    console.log('[confirmDeliveryWithEvidence] collectedAmountMxn:', collectedAmountMxn);

    const deliveredAt = new Date();
    const fromStatus = order.status as OrderStatus;
    const toStatus: OrderStatus = 'entregado';

    console.log('[confirmDeliveryWithEvidence] Starting transaction...');

    return db.transaction(async (dbTransaction) => {
      console.log('[confirmDeliveryWithEvidence] Inside transaction, updating order...');
      
      await dbTransaction
        .update(orders)
        .set({
          status: toStatus,
          deliveryEvidenceUrl: uploadResult,
          deliveryReceiverName: dto.receiverName,
          deliveryReceiverPhone: dto.receiverPhone,
          deliveryReceiverRelation: dto.receiverRelation as 'cliente' | 'familiar' | 'vecino' | 'otro',
          deliveryNotes: dto.notes,
          deliveredAt,
          updatedAt: deliveredAt,
        })
        .where(eq(orders.id, orderId));

      await dbTransaction.insert(orderStatusHistory).values({
        orderId,
        fromStatus,
        toStatus,
        changedByUserId: driverId,
      });

      await dbTransaction.insert(orderEvents).values({
        orderId,
        evento: 'entrega_confirmada',
        estadoAnterior: fromStatus,
        estadoNuevo: toStatus,
        userId: driverId,
      });

      this.trackingGateway.emitStateChange(orderId, {
        orderId,
        from: fromStatus,
        to: toStatus,
        userId: driverId,
        timestamp: deliveredAt.toISOString(),
      });

      console.log('[confirmDeliveryWithEvidence] About to credit earnings...');
      await this.walletService.creditDeliveryEarning(dbTransaction, {
        orderId,
        driverId,
        earningCredits: 35,
      });
      console.log('[confirmDeliveryWithEvidence] Earnings credited');

      await dbTransaction
        .update(driverProfiles)
        .set({ availability: 'disponible', updatedAt: deliveredAt })
        .where(eq(driverProfiles.userId, driverId));

      const [updated] = await dbTransaction
        .select()
        .from(orders)
        .where(eq(orders.id, orderId));
      return updated;
    });
  }
}