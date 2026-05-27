/**
 * Geo utilities for distance calculations and driver matching.
 */

const EARTH_RADIUS_KM = 6371;

/**
 * Calculate distance between two coordinates using Haversine formula.
 * @returns Distance in kilometers
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * c;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export interface DriverLocation {
  driverId: string;
  lat: number;
  lng: number;
  lastUpdated?: Date;
}

/**
 * Filter drivers within a given radius from a point.
 * Returns drivers sorted by distance (closest first).
 */
export function findDriversWithinRadius(
  drivers: DriverLocation[],
  originLat: number,
  originLng: number,
  radiusKm: number
): Array<DriverLocation & { distanceKm: number }> {
  const driversWithDistance = drivers.map((driver) => ({
    ...driver,
    distanceKm: calculateDistance(originLat, originLng, driver.lat, driver.lng),
  }));

  return driversWithDistance
    .filter((d) => d.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

/**
 * Sort drivers by distance to a point.
 * Returns drivers sorted by distance (closest first).
 */
export function sortDriversByDistance(
  drivers: DriverLocation[],
  originLat: number,
  originLng: number
): Array<DriverLocation & { distanceKm: number }> {
  return drivers
    .map((driver) => ({
      ...driver,
      distanceKm: calculateDistance(originLat, originLng, driver.lat, driver.lng),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);
}