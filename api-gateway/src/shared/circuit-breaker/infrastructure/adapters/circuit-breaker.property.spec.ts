import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import * as fc from 'fast-check';
import { CircuitBreakerAdapter } from './circuit-breaker.adapter';
import { CircuitState } from '../../domain/models/circuit-state.enum';

// Feature: api-gateway, Property 11: Circuit breaker isolation
describe('CircuitBreakerAdapter - Property Tests', () => {
  let adapter: CircuitBreakerAdapter;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CircuitBreakerAdapter,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultValue?: any) => {
              const config: Record<string, any> = {
                CIRCUIT_BREAKER_FAILURE_THRESHOLD: 3,
                CIRCUIT_BREAKER_SUCCESS_THRESHOLD: 2,
                CIRCUIT_BREAKER_TIMEOUT: 60000,
                CIRCUIT_BREAKER_RESET_TIMEOUT: 30000,
              };
              return config[key] ?? defaultValue;
            }),
          },
        },
      ],
    }).compile();

    adapter = module.get<CircuitBreakerAdapter>(CircuitBreakerAdapter);
  });

  // Feature: api-gateway, Property 11: Circuit breaker isolation
  it('should isolate circuit breakers for different services', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.string({ minLength: 1, maxLength: 20 }), {
          minLength: 2,
          maxLength: 5,
        }),
        fc.array(fc.boolean(), { minLength: 3, maxLength: 10 }),
        async (serviceKeys, failurePattern) => {
          // Create fresh adapter for each test
          const module: TestingModule = await Test.createTestingModule({
            providers: [
              CircuitBreakerAdapter,
              {
                provide: ConfigService,
                useValue: {
                  get: jest.fn((key: string, defaultValue?: any) => {
                    const config: Record<string, any> = {
                      CIRCUIT_BREAKER_FAILURE_THRESHOLD: 3,
                      CIRCUIT_BREAKER_SUCCESS_THRESHOLD: 2,
                      CIRCUIT_BREAKER_TIMEOUT: 60000,
                      CIRCUIT_BREAKER_RESET_TIMEOUT: 30000,
                    };
                    return config[key] ?? defaultValue;
                  }),
                },
              },
            ],
          }).compile();

          const testAdapter =
            module.get<CircuitBreakerAdapter>(CircuitBreakerAdapter);

          // Use unique service keys
          const uniqueServices = [...new Set(serviceKeys)];
          if (uniqueServices.length < 2) return;

          const service1 = uniqueServices[0];
          const service2 = uniqueServices[1];

          // Apply failure pattern to service1
          for (const shouldFail of failurePattern) {
            const operation = shouldFail
              ? jest.fn().mockRejectedValue(new Error('Failure'))
              : jest.fn().mockResolvedValue('success');

            try {
              await testAdapter.execute(service1, operation);
            } catch (error) {
              // Expected for failures
            }
          }

          const service1State = testAdapter.getState(service1);

          // Service2 should always be in CLOSED state (not affected by service1)
          const service2State = testAdapter.getState(service2);

          expect(service2State).toBe(CircuitState.CLOSED);

          // Service1 and Service2 states should be independent
          // If service1 is OPEN, service2 should still be CLOSED
          if (service1State === CircuitState.OPEN) {
            expect(service2State).toBe(CircuitState.CLOSED);
          }
        },
      ),
      { numRuns: 100 },
    );
  });

  // Feature: api-gateway, Property 12: Configurable circuit breaker thresholds
  it('should respect configured failure threshold', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 10 }),
        fc.string({ minLength: 1, maxLength: 20 }),
        async (threshold, serviceKey) => {
          // Create adapter with custom threshold
          const module: TestingModule = await Test.createTestingModule({
            providers: [
              CircuitBreakerAdapter,
              {
                provide: ConfigService,
                useValue: {
                  get: jest.fn((key: string, defaultValue?: any) => {
                    if (key === 'CIRCUIT_BREAKER_FAILURE_THRESHOLD') {
                      return threshold;
                    }
                    const config: Record<string, any> = {
                      CIRCUIT_BREAKER_SUCCESS_THRESHOLD: 2,
                      CIRCUIT_BREAKER_TIMEOUT: 60000,
                      CIRCUIT_BREAKER_RESET_TIMEOUT: 30000,
                    };
                    return config[key] ?? defaultValue;
                  }),
                },
              },
            ],
          }).compile();

          const testAdapter =
            module.get<CircuitBreakerAdapter>(CircuitBreakerAdapter);

          const operation = jest
            .fn()
            .mockRejectedValue(new Error('Service error'));

          // Fail (threshold - 1) times
          for (let i = 0; i < threshold - 1; i++) {
            try {
              await testAdapter.execute(serviceKey, operation);
            } catch (error) {
              // Expected
            }
          }

          // Circuit should still be CLOSED
          expect(testAdapter.getState(serviceKey)).toBe(CircuitState.CLOSED);

          // Fail one more time to reach threshold
          try {
            await testAdapter.execute(serviceKey, operation);
          } catch (error) {
            // Expected
          }

          // Circuit should now be OPEN
          expect(testAdapter.getState(serviceKey)).toBe(CircuitState.OPEN);
        },
      ),
      { numRuns: 100 },
    );
  });
});
