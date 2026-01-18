import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, mockAccountService, cleanupNock } from './test-utils';

describe('Movement Endpoints (e2e)', () => {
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

  describe('POST /api/movimientos', () => {
    it('should create a movement successfully', async () => {
      const createDto = {
        fecha: '2024-01-15T10:00:00.000Z',
        tipoMovimiento: 'DEPOSITO',
        valor: 500,
        cuentaId: 1,
      };

      const mockResponse = {
        movimientoId: 1,
        ...createDto,
        saldo: 2500,
      };

      mockAccountService()
        .post('/movimientos', createDto)
        .reply(201, mockResponse);

      const response = await request(app.getHttpServer())
        .post('/api/movimientos')
        .send(createDto)
        .expect(201);

      expect(response.body).toEqual(mockResponse);
    });

    it('should return 400 for invalid input', async () => {
      const invalidDto = {
        fecha: '2024-01-15T10:00:00.000Z',
        // Missing required fields
      };

      await request(app.getHttpServer())
        .post('/api/movimientos')
        .send(invalidDto)
        .expect(400);
    });

    it('should return 400 for insufficient balance', async () => {
      const createDto = {
        fecha: '2024-01-15T10:00:00.000Z',
        tipoMovimiento: 'RETIRO',
        valor: 5000,
        cuentaId: 1,
      };

      mockAccountService()
        .post('/movimientos')
        .reply(400, { message: 'Saldo no disponible' });

      await request(app.getHttpServer())
        .post('/api/movimientos')
        .send(createDto)
        .expect(400);
    });

    it('should return 503 when account service is unavailable', async () => {
      const createDto = {
        fecha: '2024-01-15T10:00:00.000Z',
        tipoMovimiento: 'DEPOSITO',
        valor: 500,
        cuentaId: 1,
      };

      mockAccountService()
        .post('/movimientos')
        .replyWithError({ code: 'ECONNREFUSED' });

      await request(app.getHttpServer())
        .post('/api/movimientos')
        .send(createDto)
        .expect(503);
    });
  });

  describe('GET /api/movimientos', () => {
    it('should return all movements', async () => {
      const mockResponse = [
        {
          movimientoId: 1,
          fecha: '2024-01-15T10:00:00.000Z',
          tipoMovimiento: 'DEPOSITO',
          valor: 500,
          saldo: 2500,
          cuentaId: 1,
        },
      ];

      mockAccountService()
        .get('/movimientos')
        .reply(200, mockResponse);

      const response = await request(app.getHttpServer())
        .get('/api/movimientos')
        .expect(200);

      expect(response.body).toEqual(mockResponse);
    });

    it('should return 503 when account service is unavailable', async () => {
      mockAccountService()
        .get('/movimientos')
        .replyWithError({ code: 'ECONNREFUSED' });

      await request(app.getHttpServer())
        .get('/api/movimientos')
        .expect(503);
    });
  });

  describe('GET /api/movimientos/:id', () => {
    it('should return a movement by id', async () => {
      const mockResponse = {
        movimientoId: 1,
        fecha: '2024-01-15T10:00:00.000Z',
        tipoMovimiento: 'DEPOSITO',
        valor: 500,
        saldo: 2500,
        cuentaId: 1,
      };

      mockAccountService()
        .get('/movimientos/1')
        .reply(200, mockResponse);

      const response = await request(app.getHttpServer())
        .get('/api/movimientos/1')
        .expect(200);

      expect(response.body).toEqual(mockResponse);
    });

    it('should return 404 when movement not found', async () => {
      mockAccountService()
        .get('/movimientos/999')
        .reply(404, { message: 'Movement not found' });

      await request(app.getHttpServer())
        .get('/api/movimientos/999')
        .expect(404);
    });
  });

  describe('DELETE /api/movimientos/:id', () => {
    it('should delete a movement', async () => {
      mockAccountService()
        .delete('/movimientos/1')
        .reply(204);

      await request(app.getHttpServer())
        .delete('/api/movimientos/1')
        .expect(204);
    });

    it('should return 404 when movement not found', async () => {
      mockAccountService()
        .delete('/movimientos/999')
        .reply(404, { message: 'Movement not found' });

      await request(app.getHttpServer())
        .delete('/api/movimientos/999')
        .expect(404);
    });
  });
});
