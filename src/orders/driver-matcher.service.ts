import { Injectable, Logger } from '@nestjs/common';
import { count, eq, and, gte, inArray } from 'drizzle-orm';
import { db } from '../db';
import { driverLocations, driverProfiles, orders, user } from '../db/schema';
import { findDriversWithinRadius, type DriverLocation } from '../utils/geo';

type OrderPriority = 'normal' | 'express' | 'urgente';

/**
 * DriverMatcherService - servicio de asignación de ordenes basado en la proximidad.
 *
 * Responsabilidades:
 * - Encontrar reparadores disponibles cerca del origen de una orden
 * - Manejar la lógica de tiempo de espera (2 minutos de espera predeterminada, si no hay respuestas)
 */
@Injectable()
export class DriverMatcherService {
  private readonly logger = new Logger(DriverMatcherService.name);
  private readonly RADIUS_KM = 3;
  private readonly OFFER_TIMEOUT_MS = 120000;

  async getActiveOrderCount(driverId: string): Promise<number> {
    const [result] = await db
      .select({ count: count() })
      .from(orders)
      .where(
        and(
          eq(orders.driverId, driverId),
          inArray(orders.status, ['asignado', 'aceptado', 'en_recorrido', 'recogido', 'en_entrega'])
        )
      );
    return result?.count ?? 0;
  }

  async findNearbyDrivers(
    originLat: number,
    originLng: number,
    orderPriority: OrderPriority = 'normal',
    radiusKm: number = this.RADIUS_KM
  ): Promise<Array<{ driverId: string; distanceKm: number; lastLocation?: DriverLocation }>> {
    const recentThreshold = new Date(Date.now() - 5 * 60 * 1000);

    const allDrivers = await db
      .select({
        userId: driverProfiles.userId,
      })
      .from(driverProfiles);

    if (allDrivers.length === 0) {
      return [];
    }

    const driverIds = allDrivers.map((d) => d.userId);

    const recentLocations = await db
      .select({
        driverId: driverLocations.driverId,
        lat: driverLocations.lat,
        lng: driverLocations.lng,
        createdAt: driverLocations.createdAt,
      })
      .from(driverLocations)
      .where(
        and(
          gte(driverLocations.createdAt, recentThreshold)
        )
      );

    const latestLocationsMap = new Map<string, { lat: number; lng: number; createdAt: Date }>();
    for (const loc of recentLocations) {
      const existing = latestLocationsMap.get(loc.driverId);
      if (!existing || new Date(loc.createdAt) > existing.createdAt) {
        latestLocationsMap.set(loc.driverId, {
          lat: parseFloat(loc.lat),
          lng: parseFloat(loc.lng),
          createdAt: new Date(loc.createdAt),
        });
      }
    }

    const driversWithLocation: DriverLocation[] = [];
    for (const driverId of driverIds) {
      const latestLoc = latestLocationsMap.get(driverId);
      if (latestLoc) {
        const activeCount = await this.getActiveOrderCount(driverId);
        const isBlocked =
          orderPriority === 'urgente'
            ? activeCount > 0
            : activeCount >= 2;
        if (!isBlocked) {
          driversWithLocation.push({
            driverId,
            lat: latestLoc.lat,
            lng: latestLoc.lng,
            lastUpdated: latestLoc.createdAt,
          });
        }
      }
    }

    const nearbyDrivers = findDriversWithinRadius(
      driversWithLocation,
      originLat,
      originLng,
      radiusKm
    );

    return nearbyDrivers.map((d) => ({
      driverId: d.driverId,
      distanceKm: d.distanceKm,
      lastLocation: d,
    }));
  }

  /**
   * Obtiene todos los reparadores disponibles.
   */
  async getAllAvailableDrivers(): Promise<string[]> {
    const drivers = await db
      .select({ userId: driverProfiles.userId })
      .from(driverProfiles);

    return drivers.map((d) => d.userId);
  }

  /**
   * Calcula el tiempo de expiración de una oferta.
   */
  getOfferExpiration(): Date {
    return new Date(Date.now() + this.OFFER_TIMEOUT_MS);
  }

  /**
   * Comprueba si una oferta ha expirado.
   */
  isOfferExpired(offerExpiresAt: Date): boolean {
    return new Date() > offerExpiresAt;
  }

  /**
   * Obtiene el radio de búsqueda en kilómetros.
   */
  getRadiusKm(): number {
    return this.RADIUS_KM;
  }

  /**
   * Obtiene el tiempo de espera en milisegundos.
   */
  getTimeoutMs(): number {
    return this.OFFER_TIMEOUT_MS;
  }

  /**
   * Obtiene los reparadores disponibles para una orden específica.
   * Devuelve los reparadores con sus detalles, ubicación y número de ordenes activas.
   */
  async getEligibleDriversForOrder(
    originLat: number,
    originLng: number,
    orderPriority: OrderPriority = 'normal',
  ): Promise<Array<{
    driverId: string;
    driverName: string;
    distanceKm: number;
    activeOrderCount: number;
    lastLocation?: DriverLocation;
  }>> {
    this.logger.log(`getEligibleDriversForOrder: originLat=${originLat}, originLng=${originLng}, priority=${orderPriority}`);

    const recentThreshold = new Date(Date.now() - 5 * 60 * 1000);
    this.logger.debug(`Looking for drivers with locations after ${recentThreshold.toISOString()}`);

    const allDrivers = await db
      .select({
        userId: driverProfiles.userId,
      })
      .from(driverProfiles);

    this.logger.debug(`Found ${allDrivers.length} total drivers`);

    if (allDrivers.length === 0) {
      this.logger.debug('No drivers found');
      return [];
    }

    const driverIds = allDrivers.map((d) => d.userId);
    this.logger.debug(`Driver IDs: ${JSON.stringify(driverIds)}`);

    const recentLocations = await db
      .select({
        driverId: driverLocations.driverId,
        lat: driverLocations.lat,
        lng: driverLocations.lng,
        createdAt: driverLocations.createdAt,
      })
      .from(driverLocations)
      .where(gte(driverLocations.createdAt, recentThreshold));

    this.logger.debug(`Found ${recentLocations.length} recent locations`);

    const latestLocationsMap = new Map<string, { lat: number; lng: number; createdAt: Date }>();
    for (const loc of recentLocations) {
      const existing = latestLocationsMap.get(loc.driverId);
      if (!existing || new Date(loc.createdAt) > existing.createdAt) {
        latestLocationsMap.set(loc.driverId, {
          lat: parseFloat(loc.lat),
          lng: parseFloat(loc.lng),
          createdAt: new Date(loc.createdAt),
        });
      }
    }

    const driverUsers = await db
      .select({ id: user.id, name: user.name })
      .from(user)
      .where(inArray(user.id, driverIds));

    const driverNamesMap = new Map(driverUsers.map((u) => [u.id, u.name ?? 'Sin nombre']));

    const eligibleDrivers: Array<{
      driverId: string;
      driverName: string;
      distanceKm: number;
      activeOrderCount: number;
      lastLocation?: DriverLocation;
    }> = [];

    for (const driverId of driverIds) {
      const latestLoc = latestLocationsMap.get(driverId);
      if (!latestLoc) continue;

      const activeCount = await this.getActiveOrderCount(driverId);
      const isBlocked =
        orderPriority === 'urgente'
          ? activeCount > 0
          : activeCount >= 2;
      if (isBlocked) continue;

      const distanceKm = this.calculateDistance(
        originLat,
        originLng,
        latestLoc.lat,
        latestLoc.lng,
      );

      eligibleDrivers.push({
        driverId,
        driverName: driverNamesMap.get(driverId) ?? 'Sin nombre',
        distanceKm,
        activeOrderCount: activeCount,
        lastLocation: {
          driverId,
          lat: latestLoc.lat,
          lng: latestLoc.lng,
          lastUpdated: latestLoc.createdAt,
        },
      });
    }

    return eligibleDrivers.sort((a, b) => a.distanceKm - b.distanceKm);
  }

  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}