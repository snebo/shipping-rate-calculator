import { Module, OnModuleInit } from '@nestjs/common';
import { UpsRatesController } from './controllers/ups-rates.controller';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { shippingEnvSchema } from './config/shipping.config';
import { HttpModule } from '@nestjs/axios';
import { CarrierRegistry } from './carriers/carrier.registry';
import { UpsAuthService } from './carriers/ups/ups.auth.service';
import { MockUpsRatingClient } from './carriers/ups/ups.mock.rating.client';
import { UpsRatingClient } from './carriers/ups/ups.rating.client';

@Module({
  imports: [
    HttpModule,
    CacheModule.register(),
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: shippingEnvSchema,
      envFilePath: '.env',
    }),
  ],
  controllers: [UpsRatesController],
  providers: [
    CarrierRegistry,
    UpsAuthService,
    UpsRatingClient,
    MockUpsRatingClient,
  ],
  exports: [CarrierRegistry],
})
export class ShippingModule implements OnModuleInit {
  constructor(
    private readonly registry: CarrierRegistry,
    private readonly upsRates: UpsRatingClient,
    private readonly mockRates: MockUpsRatingClient,
    private readonly config: ConfigService,
  ) {}

  onModuleInit() {
    const mock = String(this.config.get('UPS_MOCK')) === 'true';
    this.registry.registerRateProvider(mock ? this.mockRates : this.upsRates);
  }
}
