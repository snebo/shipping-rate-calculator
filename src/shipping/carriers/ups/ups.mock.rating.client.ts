import { Injectable } from '@nestjs/common';
import { RateQuote } from '../../domain/rate-quote';
import { RateRequest } from '../../domain/rate-request';
import { RateProvider } from '../carrier.types';
import { normalizeUpsRates } from './ups.rate.mapper';

/** Invented prices in USD. These are not UPS tariffs. */
const SERVICES = [
  { code: '03', base: 9, perKg: 1.1, days: 5 },
  { code: '12', base: 14, perKg: 1.9, days: 3 },
  { code: '02', base: 19, perKg: 2.8, days: 2 },
  { code: '01', base: 32, perKg: 4.5, days: 1 },
];

/**
 * Stands in for UPS when UPS_MOCK=true, so the API can be tried with no account.
 * Replies in the UPS response shape and goes through the same mapper.
 */
@Injectable()
export class MockUpsRatingClient implements RateProvider {
  carrier = 'ups' as const;

  getRates(request: RateRequest): Promise<RateQuote[]> {
    // Carriers charge for the larger of real weight and size-based weight.
    const billableKg = request.parcels.reduce(
      (total, { dimensions, weight }) => {
        const volumetricKg =
          (dimensions.lengthCm * dimensions.widthCm * dimensions.heightCm) /
          5000;
        return total + Math.max(weight.weightKg, volumetricKg);
      },
      0,
    );

    const international =
      request.origin.countryCode !== request.destination.countryCode;

    return Promise.resolve(
      normalizeUpsRates({
        RateResponse: {
          RatedShipment: SERVICES.map(({ code, base, perKg, days }) => ({
            Service: { Code: code },
            TotalCharges: {
              CurrencyCode: 'USD',
              MonetaryValue: (
                (base + perKg * billableKg) *
                (international ? 2.5 : 1)
              ).toFixed(2),
            },
            TimeInTransit: {
              EstimatedArrival: {
                Date: this.businessDaysFromNow(days + (international ? 3 : 0)),
              },
            },
          })),
        },
      }),
    );
  }

  private businessDaysFromNow(days: number): string {
    const date = new Date();
    while (days > 0) {
      date.setUTCDate(date.getUTCDate() + 1);
      if (date.getUTCDay() % 6 !== 0) days--;
    }
    return date.toISOString().slice(0, 10);
  }
}
