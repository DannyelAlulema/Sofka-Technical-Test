import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import nock from 'nock';

export async function createTestApp(): Promise<INestApplication> {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication();

  // Apply same configuration as main.ts
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  await app.init();
  return app;
}

export function mockCustomerService(baseUrl: string = 'http://localhost:8081') {
  return nock(baseUrl);
}

export function mockAccountService(baseUrl: string = 'http://localhost:8082') {
  return nock(baseUrl);
}

export function cleanupNock() {
  nock.cleanAll();
}
