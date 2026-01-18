import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { ICircuitBreakerPort } from '../circuit-breaker/domain/ports/circuit-breaker.port';
import { CircuitState } from '../circuit-breaker/domain/models/circuit-state.enum';

describe('HealthController', () => {
  let controller: HealthController;
  let circuitBreaker: ICircuitBreakerPort;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: 'ICircuitBreakerPort',
          useValue: {
            getState: jest.fn(),
            execute: jest.fn(),
            reset: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    circuitBreaker = module.get<ICircuitBreakerPort>('ICircuitBreakerPort');
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('check', () => {
    it('should return ok status when all services are healthy', () => {
      jest
        .spyOn(circuitBreaker, 'getState')
        .mockImplementation((serviceName: string) => {
          return CircuitState.CLOSED;
        });

      const result = controller.check();

      expect(result.status).toBe('ok');
      expect(result.services).toHaveLength(2);
      expect(result.services[0]).toEqual({
        name: 'customer-service',
        status: 'healthy',
        circuitBreakerState: CircuitState.CLOSED,
      });
      expect(result.services[1]).toEqual({
        name: 'account-service',
        status: 'healthy',
        circuitBreakerState: CircuitState.CLOSED,
      });
    });

    it('should return degraded status when customer service is unhealthy', () => {
      jest
        .spyOn(circuitBreaker, 'getState')
        .mockImplementation((serviceName: string) => {
          if (serviceName === 'customer-service') {
            return CircuitState.OPEN;
          }
          return CircuitState.CLOSED;
        });

      const result = controller.check();

      expect(result.status).toBe('degraded');
      expect(result.services[0]).toEqual({
        name: 'customer-service',
        status: 'unhealthy',
        circuitBreakerState: CircuitState.OPEN,
      });
      expect(result.services[1]).toEqual({
        name: 'account-service',
        status: 'healthy',
        circuitBreakerState: CircuitState.CLOSED,
      });
    });

    it('should return degraded status when account service is unhealthy', () => {
      jest
        .spyOn(circuitBreaker, 'getState')
        .mockImplementation((serviceName: string) => {
          if (serviceName === 'account-service') {
            return CircuitState.OPEN;
          }
          return CircuitState.CLOSED;
        });

      const result = controller.check();

      expect(result.status).toBe('degraded');
      expect(result.services[0]).toEqual({
        name: 'customer-service',
        status: 'healthy',
        circuitBreakerState: CircuitState.CLOSED,
      });
      expect(result.services[1]).toEqual({
        name: 'account-service',
        status: 'unhealthy',
        circuitBreakerState: CircuitState.OPEN,
      });
    });

    it('should return degraded status when both services are unhealthy', () => {
      jest
        .spyOn(circuitBreaker, 'getState')
        .mockImplementation((serviceName: string) => {
          return CircuitState.OPEN;
        });

      const result = controller.check();

      expect(result.status).toBe('degraded');
      expect(result.services[0].status).toBe('unhealthy');
      expect(result.services[1].status).toBe('unhealthy');
    });

    it('should include circuit breaker state HALF_OPEN', () => {
      jest
        .spyOn(circuitBreaker, 'getState')
        .mockImplementation((serviceName: string) => {
          if (serviceName === 'customer-service') {
            return CircuitState.HALF_OPEN;
          }
          return CircuitState.CLOSED;
        });

      const result = controller.check();

      expect(result.status).toBe('degraded');
      expect(result.services[0]).toEqual({
        name: 'customer-service',
        status: 'unhealthy',
        circuitBreakerState: CircuitState.HALF_OPEN,
      });
    });

    it('should include timestamp in response', () => {
      jest
        .spyOn(circuitBreaker, 'getState')
        .mockReturnValue(CircuitState.CLOSED);

      const beforeTime = new Date().toISOString();
      const result = controller.check();

      expect(result.timestamp).toBeDefined();
      expect(new Date(result.timestamp).getTime()).toBeGreaterThanOrEqual(
        new Date(beforeTime).getTime(),
      );
    });

    it('should include uptime in response', () => {
      jest
        .spyOn(circuitBreaker, 'getState')
        .mockReturnValue(CircuitState.CLOSED);

      const result = controller.check();

      expect(result.uptime).toBeDefined();
      expect(typeof result.uptime).toBe('number');
      expect(result.uptime).toBeGreaterThanOrEqual(0);
    });

    it('should check both customer and account services', () => {
      jest
        .spyOn(circuitBreaker, 'getState')
        .mockReturnValue(CircuitState.CLOSED);

      controller.check();

      expect(circuitBreaker.getState).toHaveBeenCalledWith('customer-service');
      expect(circuitBreaker.getState).toHaveBeenCalledWith('account-service');
      expect(circuitBreaker.getState).toHaveBeenCalledTimes(2);
    });

    it('should return services array with correct structure', () => {
      jest
        .spyOn(circuitBreaker, 'getState')
        .mockReturnValue(CircuitState.CLOSED);

      const result = controller.check();

      expect(result.services).toBeInstanceOf(Array);
      expect(result.services).toHaveLength(2);
      result.services.forEach((service) => {
        expect(service).toHaveProperty('name');
        expect(service).toHaveProperty('status');
        expect(service).toHaveProperty('circuitBreakerState');
      });
    });
  });
});
