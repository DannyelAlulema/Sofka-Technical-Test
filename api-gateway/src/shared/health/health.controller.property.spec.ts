import { Test, TestingModule } from '@nestjs/testing';
import * as fc from 'fast-check';
import { HealthController } from './health.controller';
import { ICircuitBreakerPort } from '../circuit-breaker/domain/ports/circuit-breaker.port';
import { CircuitState } from '../circuit-breaker/domain/models/circuit-state.enum';

describe('HealthController - Property Tests', () => {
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

  describe('Property 25: Health check service verification', () => {
    it('should verify all registered services for any circuit breaker state combination', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(
            CircuitState.CLOSED,
            CircuitState.OPEN,
            CircuitState.HALF_OPEN,
          ),
          fc.constantFrom(
            CircuitState.CLOSED,
            CircuitState.OPEN,
            CircuitState.HALF_OPEN,
          ),
          async (customerState, accountState) => {
            jest.clearAllMocks();

            jest
              .spyOn(circuitBreaker, 'getState')
              .mockImplementation((serviceName: string) => {
                if (serviceName === 'customer-service') {
                  return customerState;
                }
                if (serviceName === 'account-service') {
                  return accountState;
                }
                return CircuitState.CLOSED;
              });

            const result = controller.check();

            // Verify both services are checked
            expect(circuitBreaker.getState).toHaveBeenCalledWith(
              'customer-service',
            );
            expect(circuitBreaker.getState).toHaveBeenCalledWith(
              'account-service',
            );

            // Verify services array contains both services
            expect(result.services).toHaveLength(2);
            expect(result.services[0].name).toBe('customer-service');
            expect(result.services[1].name).toBe('account-service');

            // Verify circuit breaker states are correctly reported
            expect(result.services[0].circuitBreakerState).toBe(customerState);
            expect(result.services[1].circuitBreakerState).toBe(accountState);

            // Verify health status is correctly determined
            const customerHealthy = customerState === CircuitState.CLOSED;
            const accountHealthy = accountState === CircuitState.CLOSED;

            expect(result.services[0].status).toBe(
              customerHealthy ? 'healthy' : 'unhealthy',
            );
            expect(result.services[1].status).toBe(
              accountHealthy ? 'healthy' : 'unhealthy',
            );

            // Verify overall status
            const allHealthy = customerHealthy && accountHealthy;
            expect(result.status).toBe(allHealthy ? 'ok' : 'degraded');
          },
        ),
        { numRuns: 100 },
      );
    });

    it('should always include required fields in health check response', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(
            CircuitState.CLOSED,
            CircuitState.OPEN,
            CircuitState.HALF_OPEN,
          ),
          fc.constantFrom(
            CircuitState.CLOSED,
            CircuitState.OPEN,
            CircuitState.HALF_OPEN,
          ),
          async (customerState, accountState) => {
            jest.clearAllMocks();

            jest
              .spyOn(circuitBreaker, 'getState')
              .mockImplementation((serviceName: string) => {
                if (serviceName === 'customer-service') {
                  return customerState;
                }
                if (serviceName === 'account-service') {
                  return accountState;
                }
                return CircuitState.CLOSED;
              });

            const result = controller.check();

            // Verify required top-level fields
            expect(result).toHaveProperty('status');
            expect(result).toHaveProperty('timestamp');
            expect(result).toHaveProperty('uptime');
            expect(result).toHaveProperty('services');

            // Verify field types
            expect(typeof result.status).toBe('string');
            expect(typeof result.timestamp).toBe('string');
            expect(typeof result.uptime).toBe('number');
            expect(Array.isArray(result.services)).toBe(true);

            // Verify timestamp is valid ISO string
            expect(() => new Date(result.timestamp)).not.toThrow();
            expect(new Date(result.timestamp).toISOString()).toBe(
              result.timestamp,
            );

            // Verify uptime is non-negative
            expect(result.uptime).toBeGreaterThanOrEqual(0);

            // Verify each service has required fields
            result.services.forEach((service) => {
              expect(service).toHaveProperty('name');
              expect(service).toHaveProperty('status');
              expect(service).toHaveProperty('circuitBreakerState');

              expect(typeof service.name).toBe('string');
              expect(['healthy', 'unhealthy']).toContain(service.status);
              expect(
                [CircuitState.CLOSED, CircuitState.OPEN, CircuitState.HALF_OPEN],
              ).toContain(service.circuitBreakerState);
            });
          },
        ),
        { numRuns: 100 },
      );
    });

    it('should correctly map circuit breaker states to health status', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(
            CircuitState.CLOSED,
            CircuitState.OPEN,
            CircuitState.HALF_OPEN,
          ),
          async (state) => {
            jest.clearAllMocks();

            jest.spyOn(circuitBreaker, 'getState').mockReturnValue(state);

            const result = controller.check();

            // CLOSED = healthy, OPEN/HALF_OPEN = unhealthy
            const expectedStatus =
              state === CircuitState.CLOSED ? 'healthy' : 'unhealthy';

            result.services.forEach((service) => {
              expect(service.status).toBe(expectedStatus);
              expect(service.circuitBreakerState).toBe(state);
            });
          },
        ),
        { numRuns: 100 },
      );
    });

    it('should return ok only when all services are healthy', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(
            CircuitState.CLOSED,
            CircuitState.OPEN,
            CircuitState.HALF_OPEN,
          ),
          fc.constantFrom(
            CircuitState.CLOSED,
            CircuitState.OPEN,
            CircuitState.HALF_OPEN,
          ),
          async (customerState, accountState) => {
            jest.clearAllMocks();

            jest
              .spyOn(circuitBreaker, 'getState')
              .mockImplementation((serviceName: string) => {
                if (serviceName === 'customer-service') {
                  return customerState;
                }
                return accountState;
              });

            const result = controller.check();

            const allClosed =
              customerState === CircuitState.CLOSED &&
              accountState === CircuitState.CLOSED;

            if (allClosed) {
              expect(result.status).toBe('ok');
              expect(result.services.every((s) => s.status === 'healthy')).toBe(
                true,
              );
            } else {
              expect(result.status).toBe('degraded');
              expect(result.services.some((s) => s.status === 'unhealthy')).toBe(
                true,
              );
            }
          },
        ),
        { numRuns: 100 },
      );
    });
  });

  describe('Health check consistency', () => {
    it('should always return the same number of services', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(
            CircuitState.CLOSED,
            CircuitState.OPEN,
            CircuitState.HALF_OPEN,
          ),
          async (state) => {
            jest.clearAllMocks();
            jest.spyOn(circuitBreaker, 'getState').mockReturnValue(state);

            const result = controller.check();

            // Should always check exactly 2 services
            expect(result.services).toHaveLength(2);
            expect(circuitBreaker.getState).toHaveBeenCalledTimes(2);
          },
        ),
        { numRuns: 100 },
      );
    });

    it('should maintain service order in response', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(
            CircuitState.CLOSED,
            CircuitState.OPEN,
            CircuitState.HALF_OPEN,
          ),
          async (state) => {
            jest.clearAllMocks();
            jest.spyOn(circuitBreaker, 'getState').mockReturnValue(state);

            const result = controller.check();

            // Services should always be in the same order
            expect(result.services[0].name).toBe('customer-service');
            expect(result.services[1].name).toBe('account-service');
          },
        ),
        { numRuns: 100 },
      );
    });
  });
});
