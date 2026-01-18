import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, mockAccountService, cleanupNock } from './test-utils';

describe('Account Endpoints (e2e)', () => {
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

  describe('POST /api/cuentas', () => {
    it('should create an account successfully', async () => {
      const createDto = {
        clienteId: 1,
        tipoCuenta: 'AHORROS',
        saldoInicial: 2000,
        estado: true,
      };

      const mockResponse = {
        cuentaId: 1,
        numeroCuenta: '478758',
        ...createDto,
      };

      mockAccountService()
        .post('/cuentas', createDto)
        .reply(201, mockResponse);

      const response = await request(app.getHttpServer())
        .post('/api/cuentas')
        .send(createDto)
        .expect(201);

      expect(response.body).toEqual(mockResponse);
    });

    it('should return 400 for invalid input', async () => {
      const invalidDto = {
        numeroCuenta: '478758',
        // Missing required fields
      };

      await request(app.getHttpServer())
        .post('/api/cuentas')
        .send(invalidDto)
        .expect(400);
    });

    it('should return 503 when account service is unavailable', async () => {
      const createDto = {
        clienteId: 1,
        tipoCuenta: 'AHORROS',
        saldoInicial: 2000,
        estado: true,
      };

      mockAccountService()
        .post('/cuentas')
        .replyWithError({ code: 'ECONNREFUSED' });

      await request(app.getHttpServer())
        .post('/api/cuentas')
        .send(createDto)
        .expect(503);
    });
  });

  describe('GET /api/cuentas', () => {
    it('should return all accounts', async () => {
      const mockResponse = [
        {
          cuentaId: 1,
          numeroCuenta: '478758',
          tipoCuenta: 'AHORROS',
          saldoInicial: 2000,
          estado: true,
          clienteId: 1,
        },
      ];

      mockAccountService()
        .get('/cuentas')
        .reply(200, mockResponse);

      const response = await request(app.getHttpServer())
        .get('/api/cuentas')
        .expect(200);

      expect(response.body).toEqual(mockResponse);
    });

    it('should return 503 when account service is unavailable', async () => {
      mockAccountService()
        .get('/cuentas')
        .replyWithError({ code: 'ECONNREFUSED' });

      await request(app.getHttpServer())
        .get('/api/cuentas')
        .expect(503);
    });
  });

  describe('GET /api/cuentas/:id', () => {
    it('should return an account by id', async () => {
      const mockResponse = {
        cuentaId: 1,
        numeroCuenta: '478758',
        tipoCuenta: 'AHORROS',
        saldoInicial: 2000,
        estado: true,
        clienteId: 1,
      };

      mockAccountService()
        .get('/cuentas/1')
        .reply(200, mockResponse);

      const response = await request(app.getHttpServer())
        .get('/api/cuentas/1')
        .expect(200);

      expect(response.body).toEqual(mockResponse);
    });

    it('should return 404 when account not found', async () => {
      mockAccountService()
        .get('/cuentas/999')
        .reply(404, { message: 'Account not found' });

      await request(app.getHttpServer())
        .get('/api/cuentas/999')
        .expect(404);
    });
  });

  describe('PUT /api/cuentas/:id', () => {
    it('should update an account', async () => {
      const updateDto = {
        tipoCuenta: 'CORRIENTE',
        estado: false,
      };

      const mockResponse = {
        cuentaId: 1,
        numeroCuenta: '478758',
        tipoCuenta: 'CORRIENTE',
        saldoInicial: 2000,
        estado: false,
        clienteId: 1,
      };

      mockAccountService()
        .put('/cuentas/1', updateDto)
        .reply(200, mockResponse);

      const response = await request(app.getHttpServer())
        .put('/api/cuentas/1')
        .send(updateDto)
        .expect(200);

      expect(response.body).toEqual(mockResponse);
    });

    it('should return 404 when account not found', async () => {
      const updateDto = {
        tipoCuenta: 'CORRIENTE',
      };

      mockAccountService()
        .put('/cuentas/999')
        .reply(404, { message: 'Account not found' });

      await request(app.getHttpServer())
        .put('/api/cuentas/999')
        .send(updateDto)
        .expect(404);
    });
  });

  describe('DELETE /api/cuentas/:id', () => {
    it('should delete an account', async () => {
      mockAccountService()
        .delete('/cuentas/1')
        .reply(204);

      await request(app.getHttpServer())
        .delete('/api/cuentas/1')
        .expect(204);
    });

    it('should return 404 when account not found', async () => {
      mockAccountService()
        .delete('/cuentas/999')
        .reply(404, { message: 'Account not found' });

      await request(app.getHttpServer())
        .delete('/api/cuentas/999')
        .expect(404);
    });
  });
});
