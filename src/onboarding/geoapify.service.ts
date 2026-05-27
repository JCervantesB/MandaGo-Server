import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

export interface PostalCodeResult {
  postalCode: string;
  city: string | null;
  neighborhoods: string[];
}

export interface PlaceOption {
  formatted: string;
  lat: number;
  lon: number;
  type?: string;
  city?: string;
  street?: string;
  houseNumber?: string;
  postcode?: string;
  country?: string;
  state?: string;
}

@Injectable()
export class GeoapifyService {
  constructor(private readonly configService: ConfigService) {}

  private parseGeoapifyResults(input: unknown): Array<{
    city?: string;
    county?: string;
    suburb?: string;
    district?: string;
    neighbourhood?: string;
    quarter?: string;
  }> {
    if (!input || typeof input !== 'object') return [];
    const maybe = input as { results?: unknown };
    if (!Array.isArray(maybe.results)) return [];

    return maybe.results
      .filter(
        (r): r is Record<string, unknown> =>
          Boolean(r) && typeof r === 'object',
      )
      .map((r) => ({
        city: typeof r.city === 'string' ? r.city : undefined,
        county: typeof r.county === 'string' ? r.county : undefined,
        suburb: typeof r.suburb === 'string' ? r.suburb : undefined,
        district: typeof r.district === 'string' ? r.district : undefined,
        neighbourhood:
          typeof r.neighbourhood === 'string' ? r.neighbourhood : undefined,
        quarter: typeof r.quarter === 'string' ? r.quarter : undefined,
      }));
  }

  async lookupPostalCode(postalCode: string): Promise<PostalCodeResult> {
    const apiKey = this.configService.get<string>('GEOAPIFY_API_KEY');
    if (!apiKey || apiKey === 'dev-key') {
      return { postalCode, city: null, neighborhoods: [] };
    }

    const res = await axios.get<unknown>(
      'https://api.geoapify.com/v1/geocode/search',
      {
        params: {
          text: postalCode,
          format: 'json',
          filter: 'countrycode:mx',
          apiKey,
        },
        timeout: 10_000,
      },
    );

    const results = this.parseGeoapifyResults(res.data);

    const city =
      results.find((r) => r.city)?.city ??
      results.find((r) => r.county)?.county ??
      null;

    const neighborhoods = Array.from(
      new Set(
        results
          .map((r) => r.suburb ?? r.district ?? r.neighbourhood ?? r.quarter)
          .filter(
            (v): v is string => typeof v === 'string' && v.trim().length > 0,
          )
          .map((v) => v.trim()),
      ),
    ).slice(0, 30);

    return { postalCode, city, neighborhoods };
  }

  async reverseGeocode(lat: number, lon: number): Promise<PlaceOption | null> {
    const apiKey = this.configService.get<string>('GEOAPIFY_API_KEY');
    if (!apiKey || apiKey === 'dev-key') {
      return null;
    }

    try {
      const res = await axios.get<unknown>(
        'https://api.geoapify.com/v1/geocode/reverse',
        {
          params: { lat, lon, format: 'json', apiKey },
          timeout: 10_000,
        },
      );

      if (!res.data || typeof res.data !== 'object') return null;
      const data = res.data as { results?: unknown[] };
      if (!Array.isArray(data.results) || data.results.length === 0) return null;

      const first = data.results[0] as Record<string, unknown>;
      return {
        formatted: typeof first.formatted === 'string' ? first.formatted : '',
        lat,
        lon,
        type: typeof first.result_type === 'string' ? first.result_type : undefined,
        city: typeof first.city === 'string' ? first.city : undefined,
        street: typeof first.street === 'string' ? first.street : undefined,
        houseNumber: typeof first.housenumber === 'string' ? first.housenumber : undefined,
        postcode: typeof first.postcode === 'string' ? first.postcode : undefined,
        country: typeof first.country === 'string' ? first.country : undefined,
        state: typeof first.state === 'string' ? first.state : undefined,
      };
    } catch {
      return null;
    }
  }
}