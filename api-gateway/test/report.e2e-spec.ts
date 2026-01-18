import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, mockAccountService, cleanupNock } from './test-utils';

describe('Report Endpoints (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    cleanupNock();
  });

  describe('GET /api/reportes', () => {
    it('should return account statement with query parameters', async () => {
      const mockResponse = [
        {
          fecha: '2024-01-15',
          cliente: 'Jose Lema',
          numeroCuenta: '478758',
          tipo: 'AHORROS',
          saldoInicial: 2000,
          estado: true,
          movimiento: 500,
          saldoDisponible: 2500,
        },
      ];

      mockAccountService()
        .get('/reportes')
        .query({
          clienteId: '1',
          fechaInicio: '2024-01-01',
          fechaFin: '2024-01-31',
        })
        .reply(200, mockResponse);

      const response = await request(app.getHttpServer())
        .get('/api/reportes')
        .query({
          clienteId: 1,
          fechaInicio: '2024-01-01',
          fechaFin: '2024-01-31',
        })
        .expect(200);

      expect(response.body).toEqual(mockResponse);
    });

    it('should return 400 for missing query parameters', async () => {
      // Test with missing fechaInicio and fechaFin - ParseIntPipe will fail on undefined
      await request(app.getHttpServer())
        .get('/api/reportes')
        .query({
          // Missing all required parameters
        })
        .expect(400);
    });

    it('should forward query parameters correctly', async () => {
      const mockResponse = [];

      const scope = mockAccountService()
        .get('/reportes')
        .query({
          clienteId: '2',
          fechaInicio: '2024-02-01',
          fechaFin: '2024-02-28',
        })
        .reply(200, mockResponse);

      await request(app.getHttpServer())
        .get('/api/reportes')
        .query({
          clienteId: 2,
          fechaInicio: '2024-02-01',
          fechaFin: '2024-02-28',
        })
        .expect(200);

      expect(scope.isDone()).toBe(true);
    });

    it('should return 503 when account service is unavailable', async () => {
      mockAccountService()
        .get('/reportes')
        .query(true)
        .replyWithError({ code: 'ECONNREFUSED' });

      await request(app.getHttpServer())
        .get('/api/reportes')
        .query({
          clienteId: 1,
          fechaInicio: '2024-01-01',
          fechaFin: '2024-01-31',
        })
        .expect(503);
    });
  });
});
