import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { customerProfiles, driverProfiles } from '../db/schema';

export interface CustomerProfileInput {
  street?: string;
  streetNumber?: string;
  postalCode?: string;
  colony?: string;
  city?: string;
  state?: string;
  rfc?: string;
  businessName?: string;
}

export interface DriverProfileInput {
  street?: string;
  streetNumber?: string;
  postalCode?: string;
  colony?: string;
  city?: string;
  state?: string;
  vehicleType?: string;
}

@Injectable()
export class UserProfileService {
  async updateCustomerProfile(userId: string, data: CustomerProfileInput) {
    const setData: Record<string, unknown> = {};
    if (data.street !== undefined) setData.street = data.street;
    if (data.streetNumber !== undefined) setData.streetNumber = data.streetNumber;
    if (data.postalCode !== undefined) setData.postalCode = data.postalCode;
    if (data.colony !== undefined) setData.colony = data.colony;
    if (data.city !== undefined) setData.city = data.city;
    if (data.state !== undefined) setData.state = data.state;
    if (data.rfc !== undefined) setData.rfc = data.rfc;
    if (data.businessName !== undefined) setData.businessName = data.businessName;

    if (Object.keys(setData).length === 0) return null;

    const [profile] = await db
      .update(customerProfiles)
      .set(setData)
      .where(eq(customerProfiles.userId, userId))
      .returning();

    return profile ?? null;
  }

  async updateDriverProfile(userId: string, data: DriverProfileInput) {
    const setData: Record<string, unknown> = {};
    if (data.street !== undefined) setData.street = data.street;
    if (data.streetNumber !== undefined) setData.streetNumber = data.streetNumber;
    if (data.postalCode !== undefined) setData.postalCode = data.postalCode;
    if (data.colony !== undefined) setData.colony = data.colony;
    if (data.city !== undefined) setData.city = data.city;
    if (data.state !== undefined) setData.state = data.state;
    if (data.vehicleType !== undefined) setData.vehicleType = data.vehicleType;

    if (Object.keys(setData).length === 0) return null;

    const [profile] = await db
      .update(driverProfiles)
      .set(setData)
      .where(eq(driverProfiles.userId, userId))
      .returning();

    return profile ?? null;
  }
}