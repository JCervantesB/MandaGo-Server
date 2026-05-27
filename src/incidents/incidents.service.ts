import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { and, desc, eq } from 'drizzle-orm';
import { db } from '../db';
import {
  driverProfiles,
  incidentImages,
  incidents,
  orderEvents,
  orders,
  orderStatusHistory,
  user,
} from '../db/schema';
import { TrackingGateway } from '../tracking/tracking.gateway';
import { uploadImageToCloudinary } from '../utils/cloudinary';
import { ChatService } from '../chat/chat.service';
import {
  CreateIncidentDto,
  incidentCatalog,
  ResolveIncidentDto,
} from './incidents.dto';

type ReporterRole = 'cliente' | 'repartidor';
type IncidentStatus = 'abierta' | 'en_proceso' | 'resuelta';

/**
 * Archivo: incidents.service
 *
 * Propósito:
 * - Encapsular la lógica de negocio y persistencia del dominio de incidencias.
 *
 * Responsabilidad dentro de la arquitectura:
 * - Crear incidencias vinculadas a una orden.
 * - Cambiar el estado de la orden a `incidencia` cuando aplica.
 * - Resolver incidencias (admin) y opcionalmente mover la orden a un estado operativo.
 * - Registrar `order_events` y `order_status_history` para auditoría.
 *
 * Referencias:
 * - SPEC-007: Catálogo de Incidencias
 * - SPEC-013: Línea Temporal de Eventos
 * - SPEC-014: WebSockets y Mensajería
 * - SPEC-025: Módulo de Archivos (Cloudinary para evidencia)
 */
@Injectable()
export class IncidentsService {
  private readonly criticalIncidentCodes = new Set(['INC-007', 'INC-006']);

  constructor(
    private readonly trackingGateway: TrackingGateway,
    private readonly configService: ConfigService,
    private readonly chatService: ChatService,
  ) {}

  /**
   * Define si el estado actual de una orden permite transicionar a `incidencia`.
   */
  private canMoveToIncident(status: string) {
    return (
      status === 'aceptado' ||
      status === 'en_recorrido' ||
      status === 'recogido' ||
      status === 'en_entrega'
    );
  }

  /**
   * Retorna el catálogo de incidencias.
   */
  getCatalog() {
    return incidentCatalog;
  }

  /**
   * Lista incidencias para administración (opcionalmente filtradas).
   *
   * @param filters filtros soportados: orderId y status
   */
  async listForAdmin(filters?: { orderId?: number; status?: IncidentStatus }) {
    let query = db
      .select({
        id: incidents.id,
        orderId: incidents.orderId,
        orderPublicId: orders.publicId,
        code: incidents.code,
        title: incidents.title,
        description: incidents.description,
        status: incidents.status,
        createdByUserId: incidents.createdByUserId,
        creatorName: user.name,
        createdAt: incidents.createdAt,
        updatedAt: incidents.updatedAt,
      })
      .from(incidents)
      .leftJoin(user, eq(incidents.createdByUserId, user.id))
      .leftJoin(orders, eq(incidents.orderId, orders.id))
      .$dynamic();

    if (filters?.orderId && filters?.status) {
      query = query.where(
        and(
          eq(incidents.orderId, filters.orderId),
          eq(incidents.status, filters.status),
        ),
      ) as typeof query;
    } else if (filters?.orderId) {
      query = query.where(eq(incidents.orderId, filters.orderId)) as typeof query;
    } else if (filters?.status) {
      query = query.where(eq(incidents.status, filters.status)) as typeof query;
    }

    return query.orderBy(desc(incidents.createdAt));
  }

  /**
   * Obtiene detalle de una incidencia con imágenes y datos del creador.
   */
  async getById(incidentId: number) {
    const [incident] = await db
      .select({
        id: incidents.id,
        orderId: incidents.orderId,
        orderPublicId: orders.publicId,
        code: incidents.code,
        title: incidents.title,
        description: incidents.description,
        status: incidents.status,
        createdByUserId: incidents.createdByUserId,
        creatorName: user.name,
        creatorEmail: user.email,
        resolvedByUserId: incidents.resolvedByUserId,
        resolutionNote: incidents.resolutionNote,
        createdAt: incidents.createdAt,
        updatedAt: incidents.updatedAt,
        resolvedAt: incidents.resolvedAt,
      })
      .from(incidents)
      .leftJoin(user, eq(incidents.createdByUserId, user.id))
      .leftJoin(orders, eq(incidents.orderId, orders.id))
      .where(eq(incidents.id, incidentId));

    if (!incident) return null;

    const images = await db
      .select({ id: incidentImages.id, imageUrl: incidentImages.imageUrl, createdAt: incidentImages.createdAt })
      .from(incidentImages)
      .where(eq(incidentImages.incidentId, incidentId))
      .orderBy(incidentImages.createdAt);

    return { ...incident, images };
  }

  async listForClient(clientId: string) {
    return db
      .select({
        id: incidents.id,
        orderId: incidents.orderId,
        orderPublicId: orders.publicId,
        code: incidents.code,
        title: incidents.title,
        description: incidents.description,
        status: incidents.status,
        createdAt: incidents.createdAt,
        updatedAt: incidents.updatedAt,
      })
      .from(incidents)
      .innerJoin(orders, eq(orders.id, incidents.orderId))
      .where(eq(orders.userId, clientId))
      .orderBy(desc(incidents.createdAt));
  }

  async listForDriver(driverId: string) {
    return db
      .select({
        id: incidents.id,
        orderId: incidents.orderId,
        orderPublicId: orders.publicId,
        code: incidents.code,
        title: incidents.title,
        description: incidents.description,
        status: incidents.status,
        createdAt: incidents.createdAt,
        updatedAt: incidents.updatedAt,
      })
      .from(incidents)
      .innerJoin(orders, eq(orders.id, incidents.orderId))
      .where(eq(orders.driverId, driverId))
      .orderBy(desc(incidents.createdAt));
  }

  async getOpenIncidentForOrder(orderId: number) {
    const [incident] = await db
      .select({
        id: incidents.id,
        orderId: incidents.orderId,
        code: incidents.code,
        title: incidents.title,
        description: incidents.description,
        status: incidents.status,
        createdByUserId: incidents.createdByUserId,
        createdAt: incidents.createdAt,
        updatedAt: incidents.updatedAt,
      })
      .from(incidents)
      .where(
        and(
          eq(incidents.orderId, orderId),
          eq(incidents.status, 'abierta'),
        ),
      );
    return incident ?? null;
  }

  /**
   * Crea una incidencia para una orden.
   *
   * Reglas:
   * - El reportante debe ser dueño de la orden (cliente) o estar asignado (repartidor).
   * - Si la orden no está ya en `incidencia`, y el estado lo permite, se actualiza a `incidencia`.
   * - Si se envía evidencia, se sube a Cloudinary y se persiste la URL.
   *
   * @param reporter identidad del usuario y rol (cliente/repartidor)
   * @param dto payload validado
   */
  async createIncident(
    reporter: { id: string; role: ReporterRole },
    dto: CreateIncidentDto,
  ) {
    const [order] = await db
      .select({
        id: orders.id,
        status: orders.status,
        userId: orders.userId,
        driverId: orders.driverId,
      })
      .from(orders)
      .where(eq(orders.id, dto.orderId));

    if (!order) {
      throw new NotFoundException('Orden no encontrada');
    }

    if (reporter.role === 'cliente' && order.userId !== reporter.id) {
      throw new NotFoundException('Orden no encontrada');
    }

    if (reporter.role === 'repartidor' && order.driverId !== reporter.id) {
      throw new NotFoundException('Orden no encontrada');
    }

    const catalogEntry = incidentCatalog.find((i) => i.code === dto.code);
    if (!catalogEntry) {
      throw new ConflictException('Código de incidencia inválido');
    }

    const now = new Date();
    const shouldUpdateOrderStatus = order.status !== 'incidencia';
    if (shouldUpdateOrderStatus && !this.canMoveToIncident(order.status)) {
      throw new ConflictException(
        'Solo se puede reportar incidencia en estados: aceptado, en_recorrido, recogido, en_entrega',
      );
    }

    return db.transaction(async (dbTransaction) => {
      const [createdIncident] = await dbTransaction
        .insert(incidents)
        .values({
          orderId: dto.orderId,
          code: catalogEntry.code,
          title: catalogEntry.title,
          description: dto.description,
          status: 'abierta',
          createdByUserId: reporter.id,
          createdAt: now,
          updatedAt: now,
        })
        .returning();

      if (dto.images && dto.images.length > 0) {
        const imageRecords: { incidentId: number; imageUrl: string; createdAt: Date }[] = [];
        for (const img of dto.images) {
          const imageUrl = await uploadImageToCloudinary(
            img.base64,
            img.mimeType,
            `mandago/orders/${dto.orderId}/incidents`,
          );
          imageRecords.push({
            incidentId: createdIncident.id,
            imageUrl,
            createdAt: now,
          });
        }
        await dbTransaction.insert(incidentImages).values(imageRecords);
      }

      if (shouldUpdateOrderStatus) {
        await dbTransaction
          .update(orders)
          .set({ status: 'incidencia', updatedAt: now })
          .where(eq(orders.id, dto.orderId));

        await dbTransaction.insert(orderStatusHistory).values({
          orderId: dto.orderId,
          fromStatus: order.status,
          toStatus: 'incidencia',
          changedByUserId: reporter.id,
        });

        await dbTransaction.insert(orderEvents).values({
          orderId: dto.orderId,
          evento: 'incidencia_creada',
          estadoAnterior: order.status,
          estadoNuevo: 'incidencia',
          userId: reporter.id,
        });

        this.trackingGateway.emitStateChange(dto.orderId, {
          orderId: dto.orderId,
          from: order.status,
          to: 'incidencia',
          userId: reporter.id,
          timestamp: now.toISOString(),
        });
      }

      if (order.driverId) {
        await this.chatService.getOrCreateChannel(dto.orderId, reporter.id);
      }

      return createdIncident;
    });
  }

  /**
   * Resuelve una incidencia (admin) y opcionalmente mueve la orden a un estado permitido.
   *
   * Nota:
   * - Si `dto.orderStatus` está presente, la orden debe estar en `incidencia`.
   * - Si se mueve la orden a `cancelado`, se libera al repartidor si existe.
   *
   * @param adminId ID del admin que resuelve
   * @param incidentId ID de la incidencia a resolver
   * @param dto payload de resolución
   */
  async resolveIncident(
    adminId: string,
    incidentId: number,
    dto: ResolveIncidentDto,
  ) {
    const [found] = await db
      .select({
        incident: incidents,
        order: {
          id: orders.id,
          status: orders.status,
          driverId: orders.driverId,
        },
      })
      .from(incidents)
      .innerJoin(orders, eq(orders.id, incidents.orderId))
      .where(eq(incidents.id, incidentId));

    if (!found) {
      throw new NotFoundException('Incidencia no encontrada');
    }

    const now = new Date();
    const fromOrderStatus = found.order.status;
    const resolvedOrderStatus = dto.orderStatus ?? 'cancelado';

    return db.transaction(async (dbTransaction) => {
      await dbTransaction
        .update(incidents)
        .set({
          status: 'resuelta',
          resolutionNote: dto.resolutionNote,
          resolvedByUserId: adminId,
          resolvedAt: now,
          updatedAt: now,
        })
        .where(eq(incidents.id, incidentId));

      if (fromOrderStatus === 'incidencia') {
        await dbTransaction
          .update(orders)
          .set({ status: resolvedOrderStatus, updatedAt: now })
          .where(eq(orders.id, found.order.id));

        await dbTransaction.insert(orderStatusHistory).values({
          orderId: found.order.id,
          fromStatus: 'incidencia',
          toStatus: resolvedOrderStatus,
          changedByUserId: adminId,
          note: dto.resolutionNote,
        });

        await dbTransaction.insert(orderEvents).values({
          orderId: found.order.id,
          evento: 'incidencia_resuelta',
          estadoAnterior: 'incidencia',
          estadoNuevo: resolvedOrderStatus,
          userId: adminId,
        });

        this.trackingGateway.emitStateChange(found.order.id, {
          orderId: found.order.id,
          from: 'incidencia',
          to: resolvedOrderStatus,
          userId: adminId,
          timestamp: now.toISOString(),
        });

        if (resolvedOrderStatus === 'cancelado' && found.order.driverId) {
          await dbTransaction
            .update(driverProfiles)
            .set({ availability: 'disponible', updatedAt: now })
            .where(eq(driverProfiles.userId, found.order.driverId));
        }
      }

      const [updatedIncident] = await dbTransaction
        .select()
        .from(incidents)
        .where(eq(incidents.id, incidentId));
      return updatedIncident;
    });
  }
}
