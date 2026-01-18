import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, cleanupNock } from './test-utils';

describe('Health Endpoint (e2e)', () => {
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

  describe('GET /health', () => {
    it('should return health status with circuit breaker states', async () => {
      const response = await request(app.getHttpServer())
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
      expect(response.body).toHaveProperty('services');
      expect(Array.isArray(response.body.services)).toBe(true);
      
      // Verify services array contains customer and account services
      const serviceNames = response.body.services.map((s: any) => s.name);
      expect(serviceNames).toContain('customer-service');
      expect(serviceNames).toContain('account-service');
      
      // Verify each service has required properties
      response.body.services.forEach((service: any) => {
        expect(service).toHaveProperty('name');
        expect(service).toHaveProperty('circuitBreakerState');
        expect(['CLOSED', 'OPEN', 'HALF_OPEN']).toContain(
          service.circuitBreakerState,
        );
      });
    });

    it('should return ok status when all circuit breakers are closed', async () => {
      const response = await request(app.getHttpServer())
        .get('/health')
        .expect(200);

      // Initially all circuit breakers should be CLOSED
      const allClosed = response.body.services.every(
        (s: any) => s.circuitBreakerState === 'CLOSED',
      );
      
      if (allClosed) {
        expect(response.body.status).toBe('ok');
      }
    });
  });
});
