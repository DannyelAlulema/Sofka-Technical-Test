import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ServiceUnavailableException } from '@nestjs/common';
import { CircuitBreakerAdapter } from './circuit-breaker.adapter';
import { CircuitState } from '../../domain/models/circuit-state.enum';

describe('CircuitBreakerAdapter', () => {
  let adapter: CircuitBreakerAdapter;
  let configService: ConfigService;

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
                CIRCUIT_BREAKER_RESET_TIMEOUT: 1000, // Short timeout for testing
              };
              return config[key] ?? defaultValue;
            }),
          },
        },
      ],
    }).compile();

    adapter = module.get<CircuitBreakerAdapter>(CircuitBreakerAdapter);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(adapter).toBeDefined();
  });

  describe('execute', () => {
    it('should execute operation successfully when circuit is CLOSED', async () => {
      const operation = jest.fn().mockResolvedValue('success');
      const result = await adapter.execute('test-service', operation);

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(1);
      expect(adapter.getState('test-service')).toBe(CircuitState.CLOSED);
    });

    it('should transition to OPEN after failure threshold is reached', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Service error'));

      // Fail 3 times (threshold)
      for (let i = 0; i < 3; i++) {
        try {
          await adapter.execute('test-service', operation);
        } catch (error) {
          // Expected
        }
      }

      expect(adapter.getState('test-service')).toBe(CircuitState.OPEN);
    });

    it('should throw ServiceUnavailableException when circuit is OPEN', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Service error'));

      // Open the circuit
      for (let i = 0; i < 3; i++) {
        try {
          await adapter.execute('test-service', operation);
        } catch (error) {
          // Expected
        }
      }

      // Try to execute when circuit is OPEN
      await expect(
        adapter.execute('test-service', operation),
      ).rejects.toThrow(ServiceUnavailableException);
    });

    it('should use fallback when circuit is OPEN and fallback is provided', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Service error'));
      const fallback = jest.fn().mockReturnValue('fallback-value');

      // Open the circuit
      for (let i = 0; i < 3; i++) {
        try {
          await adapter.execute('test-service', operation);
        } catch (error) {
          // Expected
        }
      }

      // Execute with fallback
      const result = await adapter.execute('test-service', operation, fallback);

      expect(result).toBe('fallback-value');
      expect(fallback).toHaveBeenCalledTimes(1);
    });

    it('should transition to HALF_OPEN after reset timeout', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Service error'));

      // Open the circuit
      for (let i = 0; i < 3; i++) {
        try {
          await adapter.execute('test-service', operation);
        } catch (error) {
          // Expected
        }
      }

      expect(adapter.getState('test-service')).toBe(CircuitState.OPEN);

      // Wait for reset timeout
      await new Promise((resolve) => setTimeout(resolve, 1100));

      // Next execution should transition to HALF_OPEN
      operation.mockResolvedValue('success');
      await adapter.execute('test-service', operation);

      expect(adapter.getState('test-service')).toBe(CircuitState.HALF_OPEN);
    });

    it('should transition from HALF_OPEN to CLOSED after success threshold', async () => {
      const operation = jest.fn();

      // Open the circuit
      operation.mockRejectedValue(new Error('Service error'));
      for (let i = 0; i < 3; i++) {
        try {
          await adapter.execute('test-service', operation);
        } catch (error) {
          // Expected
        }
      }

      // Wait for reset timeout
      await new Promise((resolve) => setTimeout(resolve, 1100));

      // Succeed twice (success threshold)
      operation.mockResolvedValue('success');
      await adapter.execute('test-service', operation);
      await adapter.execute('test-service', operation);

      expect(adapter.getState('test-service')).toBe(CircuitState.CLOSED);
    });

    it('should transition from HALF_OPEN back to OPEN on failure', async () => {
      const operation = jest.fn();

      // Open the circuit
      operation.mockRejectedValue(new Error('Service error'));
      for (let i = 0; i < 3; i++) {
        try {
          await adapter.execute('test-service', operation);
        } catch (error) {
          // Expected
        }
      }

      // Wait for reset timeout
      await new Promise((resolve) => setTimeout(resolve, 1100));

      // Fail in HALF_OPEN state
      try {
        await adapter.execute('test-service', operation);
      } catch (error) {
        // Expected
      }

      expect(adapter.getState('test-service')).toBe(CircuitState.OPEN);
    });

    it('should track circuits independently for different services', async () => {
      const operation1 = jest.fn().mockRejectedValue(new Error('Service 1 error'));
      const operation2 = jest.fn().mockResolvedValue('success');

      // Fail service1
      for (let i = 0; i < 3; i++) {
        try {
          await adapter.execute('service1', operation1);
        } catch (error) {
          // Expected
        }
      }

      // Succeed with service2
      await adapter.execute('service2', operation2);

      expect(adapter.getState('service1')).toBe(CircuitState.OPEN);
      expect(adapter.getState('service2')).toBe(CircuitState.CLOSED);
    });
  });

  describe('getState', () => {
    it('should return CLOSED for new circuit', () => {
      expect(adapter.getState('new-service')).toBe(CircuitState.CLOSED);
    });

    it('should return current state of circuit', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Service error'));

      // Open the circuit
      for (let i = 0; i < 3; i++) {
        try {
          await adapter.execute('test-service', operation);
        } catch (error) {
          // Expected
        }
      }

      expect(adapter.getState('test-service')).toBe(CircuitState.OPEN);
    });
  });

  describe('reset', () => {
    it('should reset circuit to CLOSED state', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Service error'));

      // Open the circuit
      for (let i = 0; i < 3; i++) {
        try {
          await adapter.execute('test-service', operation);
        } catch (error) {
          // Expected
        }
      }

      expect(adapter.getState('test-service')).toBe(CircuitState.OPEN);

      // Reset the circuit
      adapter.reset('test-service');

      expect(adapter.getState('test-service')).toBe(CircuitState.CLOSED);
    });

    it('should reset failure and success counts', async () => {
      const operation = jest.fn();

      // Fail twice (not enough to open)
      operation.mockRejectedValue(new Error('Service error'));
      for (let i = 0; i < 2; i++) {
        try {
          await adapter.execute('test-service', operation);
        } catch (error) {
          // Expected
        }
      }

      // Reset
      adapter.reset('test-service');

      // Should not open after one more failure (counts were reset)
      try {
        await adapter.execute('test-service', operation);
      } catch (error) {
        // Expected
      }

      expect(adapter.getState('test-service')).toBe(CircuitState.CLOSED);
    });
  });
});
