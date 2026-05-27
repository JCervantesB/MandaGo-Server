import { Injectable, NotFoundException } from '@nestjs/common';
import {  count, desc, eq, inArray } from 'drizzle-orm';
import { db } from '../db';
import {
  incidents,
  orders,
  user,
  walletTransactions,
} from '../db/schema';
import { OrderCreationService } from './order-creation.service';
import { OrderDeliveryService } from './order-delivery.service';
import { OrderQueryService } from './order-query.service';
import { OrderWorkflowService } from './order-workflow.service';
import type {
  ConfirmDeliveryEvidenceDto,
  CreateOrderDto,
  OrderStatus,
  UpdateOrderStatusDto,
} from './orders.dto';

@Injectable()
export class OrdersService {
  constructor(
    private readonly creationService: OrderCreationService,
    private readonly queryService: OrderQueryService,
    private readonly workflowService: OrderWorkflowService,
    private readonly deliveryService: OrderDeliveryService,
  ) {}

  async createOrder(userId: string, dto: CreateOrderDto) {
    return this.creationService.createOrder(userId, dto);
  }

  async listOrdersForUser(userId: string, page = 1, limit = 5, statusFilter?: string) {
    const { orders, total } = await this.queryService.findAllByUser(userId, page, limit, statusFilter);
    const totalPages = Math.ceil(total / limit);
    return { data: orders, total, page, limit, totalPages };
  }

  async listAllOrders(page = 1, limit = 10, statusFilter?: string) {
    const offset = (page - 1) * limit;
    const baseQuery = db.select().from(orders).$dynamic();
    let filteredQuery = baseQuery;
    if (statusFilter) {
      const statuses = statusFilter.split(',');
      filteredQuery = baseQuery.where(inArray(orders.status, statuses as any));
    }
    const countResult = await db
      .select({ count: count() })
      .from(orders);
    const total = countResult[0]?.count ?? 0;
    const rows = await filteredQuery
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset);
    const totalPages = Math.ceil(total / limit);
    return { data: rows, total, page, limit, totalPages };
  }

  async getOrderById(orderId: number) {
    return this.queryService.findById(orderId);
  }

  async getOrderForUser(orderId: number, userId: string) {
    const order = await this.queryService.findById(orderId);
    if (!order || order.userId !== userId) {
      throw new NotFoundException('Orden no encontrada');
    }
    return order;
  }

  async listOrdersPendingAcceptanceForDriver(driverId: string) {
    return this.workflowService.listOrdersPendingAcceptanceForDriver(driverId);
  }

  async listAvailableOrdersForDriver() {
    return this.workflowService.listAvailableOrdersForDriver();
  }

  async publishOrder(orderId: number, userId: string) {
    return this.workflowService.publishOrder(orderId, userId);
  }

  async claimOrder(orderId: number, driverId: string) {
    return this.workflowService.claimOrder(orderId, driverId);
  }

  async listActiveOrdersForDriver(driverId: string) {
    return this.workflowService.listActiveOrdersForDriver(driverId);
  }

  async listDeliveredOrdersForDriver(driverId: string, limit = 10) {
    return this.workflowService.listDeliveredOrdersForDriver(driverId, limit);
  }

  async updateOrderStatusByDriver(
    orderId: number,
    driverId: string,
    dto: UpdateOrderStatusDto,
  ) {
    return this.workflowService.updateOrderStatusByDriver(
      orderId,
      driverId,
      dto.status as OrderStatus,
    );
  }

  async confirmDeliveryWithEvidence(
    orderId: number,
    driverId: string,
    dto: ConfirmDeliveryEvidenceDto,
  ) {
    return this.deliveryService.confirmDeliveryWithEvidence(orderId, driverId, dto);
  }

  async getDriverStats(driverId: string) {
    return this.queryService.getDriverStats(driverId);
  }

  async getDriverStatsDetailed(driverId: string) {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const allDriverOrders = await db
      .select({
        status: orders.status,
        driverEarning: orders.driverEarning,
        createdAt: orders.createdAt,
        deliveredAt: orders.deliveredAt,
      })
      .from(orders)
      .where(eq(orders.driverId, driverId));

    const dayOrders = allDriverOrders.filter(o => {
      const deliveredDate = o.deliveredAt ? new Date(o.deliveredAt) : null;
      return deliveredDate && deliveredDate >= startOfDay;
    });
    const weekOrders = allDriverOrders.filter(o => {
      const deliveredDate = o.deliveredAt ? new Date(o.deliveredAt) : null;
      return deliveredDate && deliveredDate >= startOfWeek;
    });
    const monthOrders = allDriverOrders.filter(o => {
      const deliveredDate = o.deliveredAt ? new Date(o.deliveredAt) : null;
      return deliveredDate && deliveredDate >= startOfMonth;
    });

    const dayDelivered = dayOrders.filter(o => o.status === 'entregado').length;
    const weekDelivered = weekOrders.filter(o => o.status === 'entregado').length;
    const monthDelivered = monthOrders.filter(o => o.status === 'entregado').length;

    const dayEarnings = dayOrders.filter(o => o.status === 'entregado').reduce((sum, o) => sum + (o.driverEarning ?? 0), 0);
    const weekEarnings = weekOrders.filter(o => o.status === 'entregado').reduce((sum, o) => sum + (o.driverEarning ?? 0), 0);
    const monthEarnings = monthOrders.filter(o => o.status === 'entregado').reduce((sum, o) => sum + (o.driverEarning ?? 0), 0);

    return {
      dayDelivered,
      dayEarnings,
      weekDelivered,
      weekEarnings,
      monthDelivered,
      monthEarnings,
    };
  }

  async getDriverActiveOrders(driverId: string) {
    return this.queryService.getDriverActiveOrders(driverId);
  }

  async findPendingSettlements(page = 1, limit = 20) {
    return this.queryService.findPendingSettlements(page, limit);
  }

  async getOrderWithDriver(orderId: number) {
    return this.queryService.getOrderWithDriver(orderId);
  }

  async cancelOrderByClient(orderId: number, userId: string) {
    return this.workflowService.cancelOrderByClient(orderId, userId);
  }

  async unassignOrder(orderId: number, adminId: string) {
    return this.workflowService.unassignOrder(orderId, adminId);
  }

  async abandonOrder(orderId: number, driverId: string) {
    return this.workflowService.abandonOrder(orderId, driverId);
  }

  async getCustomerStats(userId: string) {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const DELIVERED = 'entregado';
    const ACTIVE_STATUSES = ['creado', 'asignado', 'aceptado', 'en_recorrido', 'recogido', 'en_entrega', 'incidencia'];

    const allUserOrders = await db
      .select({ status: orders.status, serviceFee: orders.serviceFee, createdAt: orders.createdAt })
      .from(orders)
      .where(eq(orders.userId, userId));

    const weekOrders = allUserOrders.filter(o => new Date(o.createdAt) >= startOfWeek);
    const monthOrders = allUserOrders.filter(o => new Date(o.createdAt) >= startOfMonth);

    const weekTotal = weekOrders.length;
    const monthTotal = monthOrders.length;
    const weekDelivered = weekOrders.filter(o => o.status === DELIVERED).length;
    const monthDelivered = monthOrders.filter(o => o.status === DELIVERED).length;
    const weekActive = weekOrders.filter(o => ACTIVE_STATUSES.includes(o.status)).length;
    const monthActive = monthOrders.filter(o => ACTIVE_STATUSES.includes(o.status)).length;
    const weekSpent = weekOrders.reduce((sum, o) => sum + (o.serviceFee ?? 0), 0);
    const monthSpent = monthOrders.reduce((sum, o) => sum + (o.serviceFee ?? 0), 0);

    return { weekTotal, monthTotal, weekDelivered, monthDelivered, weekSpent, monthSpent, weekActive, monthActive };
  }

  async getAdminStats() {
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const ACTIVE_STATUSES = ['creado', 'asignado', 'aceptado', 'en_recorrido', 'recogido', 'en_entrega', 'incidencia'];
    const DELIVERED = 'entregado';
    const CANCELLED = 'cancelado';

    const allOrders = await db
      .select({ status: orders.status, createdAt: orders.createdAt })
      .from(orders);

    const allTransactions = await db
      .select({ monto: walletTransactions.monto, tipo: walletTransactions.tipo, createdAt: walletTransactions.createdAt })
      .from(walletTransactions)
      .where(inArray(walletTransactions.tipo, ['service_charge', 'acceptance_fee'] as any));

    const dayOrders = allOrders.filter(o => new Date(o.createdAt) >= startOfDay);
    const weekOrders = allOrders.filter(o => new Date(o.createdAt) >= startOfWeek);
    const monthOrders = allOrders.filter(o => new Date(o.createdAt) >= startOfMonth);

    const dayTx = allTransactions.filter(t => new Date(t.createdAt) >= startOfDay);
    const weekTx = allTransactions.filter(t => new Date(t.createdAt) >= startOfWeek);
    const monthTx = allTransactions.filter(t => new Date(t.createdAt) >= startOfMonth);

    const allOpenIncidents = await db.select({ status: incidents.status, createdAt: incidents.createdAt }).from(incidents);
    const allUsers = await db.select({ role: user.role }).from(user);

    const dayIncidentsOpen = allOpenIncidents.filter(i => ['abierta', 'en_proceso'].includes(i.status) && new Date(i.createdAt) >= startOfDay).length;
    const weekIncidentsOpen = allOpenIncidents.filter(i => ['abierta', 'en_proceso'].includes(i.status) && new Date(i.createdAt) >= startOfWeek).length;
    const monthIncidentsOpen = allOpenIncidents.filter(i => ['abierta', 'en_proceso'].includes(i.status) && new Date(i.createdAt) >= startOfMonth).length;

    const dayIncidentsClosed = allOpenIncidents.filter(i => i.status === 'resuelta' && new Date(i.createdAt) >= startOfDay).length;
    const weekIncidentsClosed = allOpenIncidents.filter(i => i.status === 'resuelta' && new Date(i.createdAt) >= startOfWeek).length;
    const monthIncidentsClosed = allOpenIncidents.filter(i => i.status === 'resuelta' && new Date(i.createdAt) >= startOfMonth).length;

    return {
      orders: {
        dayTotal: dayOrders.length,
        dayActive: dayOrders.filter(o => ACTIVE_STATUSES.includes(o.status)).length,
        dayDelivered: dayOrders.filter(o => o.status === DELIVERED).length,
        dayCancelled: dayOrders.filter(o => o.status === CANCELLED).length,
        weekTotal: weekOrders.length,
        weekActive: weekOrders.filter(o => ACTIVE_STATUSES.includes(o.status)).length,
        weekDelivered: weekOrders.filter(o => o.status === DELIVERED).length,
        weekCancelled: weekOrders.filter(o => o.status === CANCELLED).length,
        monthTotal: monthOrders.length,
        monthActive: monthOrders.filter(o => ACTIVE_STATUSES.includes(o.status)).length,
        monthDelivered: monthOrders.filter(o => o.status === DELIVERED).length,
        monthCancelled: monthOrders.filter(o => o.status === CANCELLED).length,
        total: allOrders.length,
      },
      incidents: {
        dayOpen: dayIncidentsOpen,
        weekOpen: weekIncidentsOpen,
        monthOpen: monthIncidentsOpen,
        dayClosed: dayIncidentsClosed,
        weekClosed: weekIncidentsClosed,
        monthClosed: monthIncidentsClosed,
        totalOpen: allOpenIncidents.filter(i => ['abierta', 'en_proceso'].includes(i.status)).length,
        totalClosed: allOpenIncidents.filter(i => i.status === 'resuelta').length,
      },
      users: {
        clients: allUsers.filter(u => u.role === 'cliente').length,
        drivers: allUsers.filter(u => u.role === 'repartidor').length,
      },
      revenue: {
        dayTotal: dayTx.reduce((sum, t) => sum + Math.abs(t.monto), 0),
        weekTotal: weekTx.reduce((sum, t) => sum + Math.abs(t.monto), 0),
        monthTotal: monthTx.reduce((sum, t) => sum + Math.abs(t.monto), 0),
      },
    };
  }
}