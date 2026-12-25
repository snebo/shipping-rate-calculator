import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip unknown properties
      forbidNonWhitelisted: false,
      transform: true, // auto-transform payloads to DTO instances
    }),
  );
  const config = new DocumentBuilder()
    .setTitle('Shipping Rate Calculator')
    .setDescription(
      'Rate shopping behind a carrier-agnostic interface. With UPS_MOCK=true ' +
        'the prices are invented and no UPS account is used. Try it out, then ' +
        'Execute to get sample rates.',
    )
    .setVersion('1.0')
    .build();
  SwaggerModule.setup('api', app, SwaggerModule.createDocument(app, config));

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
