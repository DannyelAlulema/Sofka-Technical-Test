import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, mockCustomerService, cleanupNock } from './test-utils';

describe('Customer Endpoints (e2e)', () => {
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

  describe('POST /api/customers', () => {
    it('should create a customer successfully', async () => {
      const createDto = {
        nombre: 'Jose Lema',
        genero: 'MASCULINO',
        edad: 35,
        identificacion: '1234567890',
        direccion: 'Otavalo sn y principal',
        telefono: '098254785',
        contrasena: '1234',
        estado: true,
      };

      const mockResponse = {
        clienteId: 1,
        ...createDto,
      };

      mockCustomerService()
        .post('/clientes', createDto)
        .reply(201, mockResponse);

      const response = await request(app.getHttpServer())
        .post('/api/customers')
        .send(createDto)
        .expect(201);

      expect(response.body).toEqual(mockResponse);
    });

    it('should return 400 for invalid input', async () => {
      const invalidDto = {
        nombre: 'Jose Lema',
        // Missing required fields
      };

      await request(app.getHttpServer())
        .post('/api/customers')
        .send(invalidDto)
        .expect(400);
    });

    it('should return 503 when customer service is unavailable', async () => {
      const createDto = {
        nombre: 'Jose Lema',
        genero: 'MASCULINO',
        edad: 35,
        identificacion: '1234567890',
        direccion: 'Otavalo sn y principal',
        telefono: '098254785',
        contrasena: '1234',
        estado: true,
      };

      mockCustomerService()
        .post('/clientes')
        .replyWithError({ code: 'ECONNREFUSED' });

      await request(app.getHttpServer())
        .post('/api/customers')
        .send(createDto)
        .expect(503);
    });
  });

  describe('GET /api/customers', () => {
    it('should return all customers', async () => {
      const mockResponse = [
        {
          clienteId: 1,
          nombre: 'Jose Lema',
          genero: 'MASCULINO',
          edad: 35,
          identificacion: '1234567890',
          direccion: 'Otavalo sn y principal',
          telefono: '098254785',
          estado: true,
        },
      ];

      mockCustomerService()
        .get('/clientes')
        .reply(200, mockResponse);

      const response = await request(app.getHttpServer())
        .get('/api/customers')
        .expect(200);

      expect(response.body).toEqual(mockResponse);
    });

    it('should return 503 when customer service is unavailable', async () => {
      mockCustomerService()
        .get('/clientes')
        .replyWithError({ code: 'ECONNREFUSED' });

      await request(app.getHttpServer())
        .get('/api/customers')
        .expect(503);
    });
  });

  describe('GET /api/customers/:id', () => {
    it('should return a customer by id', async () => {
      const mockResponse = {
        clienteId: 1,
        nombre: 'Jose Lema',
        genero: 'MASCULINO',
        edad: 35,
        identificacion: '1234567890',
        direccion: 'Otavalo sn y principal',
        telefono: '098254785',
        estado: true,
      };

      mockCustomerService()
        .get('/clientes/1')
        .reply(200, mockResponse);

      const response = await request(app.getHttpServer())
        .get('/api/customers/1')
        .expect(200);

      expect(response.body).toEqual(mockResponse);
    });

    it('should return 404 when customer not found', async () => {
      mockCustomerService()
        .get('/clientes/999')
        .reply(404, { message: 'Customer not found' });

      await request(app.getHttpServer())
        .get('/api/customers/999')
        .expect(404);
    });
  });

  describe('PUT /api/customers/:id', () => {
    it('should update a customer', async () => {
      const updateDto = {
        nombre: 'Jose Lema Actualizado',
        edad: 36,
      };

      const mockResponse = {
        clienteId: 1,
        nombre: 'Jose Lema Actualizado',
        genero: 'MASCULINO',
        edad: 36,
        identificacion: '1234567890',
        direccion: 'Otavalo sn y principal',
        telefono: '098254785',
        estado: true,
      };

      mockCustomerService()
        .put('/clientes/1', updateDto)
        .reply(200, mockResponse);

      const response = await request(app.getHttpServer())
        .put('/api/customers/1')
        .send(updateDto)
        .expect(200);

      expect(response.body).toEqual(mockResponse);
    });

    it('should return 404 when customer not found', async () => {
      const updateDto = {
        nombre: 'Jose Lema Actualizado',
      };

      mockCustomerService()
        .put('/clientes/999')
        .reply(404, { message: 'Customer not found' });

      await request(app.getHttpServer())
        .put('/api/customers/999')
        .send(updateDto)
        .expect(404);
    });
  });

  describe('DELETE /api/customers/:id', () => {
    it('should delete a customer', async () => {
      mockCustomerService()
        .delete('/clientes/1')
        .reply(204);

      await request(app.getHttpServer())
        .delete('/api/customers/1')
        .expect(204);
    });

    it('should return 404 when customer not found', async () => {
      mockCustomerService()
        .delete('/clientes/999')
        .reply(404, { message: 'Customer not found' });

      await request(app.getHttpServer())
        .delete('/api/customers/999')
        .expect(404);
    });
  });
});
