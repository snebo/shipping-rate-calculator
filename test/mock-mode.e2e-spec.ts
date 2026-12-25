import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';

interface Quote {
  serviceName: string;
  totalCharge: { amount: string };
}

const address = (postalCode: string, countryCode = 'US') => ({
  address1: '1 Main',
  city: 'Atlanta',
  postalCode,
  countryCode,
});

const body = (weightKg = 2, destinationCountry = 'US') => ({
  origin: address('30301'),
  destination: address('10001', destinationCountry),
  parcels: [
    {
      dimensions: { lengthCm: 10, widthCm: 20, heightCm: 30 },
      weight: { weightKg },
    },
  ],
});

describe('Mock mode (e2e)', () => {
  let app: INestApplication;
  const saved = { ...process.env };

  const rates = async (payload: object) => {
    const res = await request(app.getHttpServer())
      .post('/ups/ups_rates')
      .send(payload)
      .expect(201);
    return (res.body as { quotes: Quote[] }).quotes;
  };
  const ground = async (payload: object) =>
    Number((await rates(payload))[0].totalCharge.amount);

  beforeAll(async () => {
    delete process.env.UPS_CLIENT_ID;
    delete process.env.UPS_CLIENT_SECRET;
    delete process.env.UPS_OAUTH_TOKEN_URL;
    delete process.env.UPS_RATING_URL;
    process.env.UPS_MOCK = 'true';

    // Imported late: configuration is read when the module file loads.
    const { AppModule } = await import('../src/app.module');
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    process.env = saved;
  });

  it('returns quotes with no UPS account', async () => {
    const quotes = await rates(body());

    expect(quotes.map((q) => q.serviceName)).toEqual([
      'UPS Ground',
      'UPS 3 Day Select',
      'UPS 2nd Day Air',
      'UPS Next Day Air',
    ]);
  });

  it('charges more for heavier and international shipments', async () => {
    const light = await ground(body(2));

    expect(await ground(body(20))).toBeGreaterThan(light);
    expect(await ground(body(2, 'GB'))).toBeGreaterThan(light);
  });

  it.each(['origin', 'destination', 'parcels'])(
    'answers 400, not 500, when %s is missing',
    async (field) => {
      await request(app.getHttpServer())
        .post('/ups/ups_rates')
        .send({ ...body(), [field]: undefined })
        .expect(400);
    },
  );
});
