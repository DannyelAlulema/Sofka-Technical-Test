import 'reflect-metadata';
import * as fc from 'fast-check';
import { validate } from './validation.schema';

describe('Configuration Validation - Property Tests', () => {
  it('should use configured values when provided', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1024, max: 65535 }),
        fc.integer({ min: 1, max: 20 }),
        fc.integer({ min: 1, max: 10 }),
        fc.integer({ min: 10000, max: 120000 }),
        fc.integer({ min: 1000, max: 10000 }),
        async (port, failureThreshold, successThreshold, cbTimeout, httpTimeout) => {
          const config = {
            PORT: port,
            CUSTOMER_SERVICE_URL: 'http://localhost:8081',
            ACCOUNT_SERVICE_URL: 'http://localhost:8082',
            CIRCUIT_BREAKER_FAILURE_THRESHOLD: failureThreshold,
            CIRCUIT_BREAKER_SUCCESS_THRESHOLD: successThreshold,
            CIRCUIT_BREAKER_TIMEOUT: cbTimeout,
            HTTP_TIMEOUT: httpTimeout,
          };

          const result = validate(config);

          expect(result.PORT).toBe(port);
          expect(result.CIRCUIT_BREAKER_FAILURE_THRESHOLD).toBe(failureThreshold);
          expect(result.CIRCUIT_BREAKER_SUCCESS_THRESHOLD).toBe(successThreshold);
          expect(result.CIRCUIT_BREAKER_TIMEOUT).toBe(cbTimeout);
          expect(result.HTTP_TIMEOUT).toBe(httpTimeout);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('should use default values when configuration is not specified', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('http://localhost:8081', 'http://customer:8081'),
        fc.constantFrom('http://localhost:8082', 'http://account:8082'),
        async (customerUrl, accountUrl) => {
          const config = {
            CUSTOMER_SERVICE_URL: customerUrl,
            ACCOUNT_SERVICE_URL: accountUrl,
          };

          const result = validate(config);

          // Should have default values
          expect(result.PORT).toBe(3000);
          expect(result.NODE_ENV).toBe('development');
          expect(result.CIRCUIT_BREAKER_FAILURE_THRESHOLD).toBe(5);
          expect(result.CIRCUIT_BREAKER_SUCCESS_THRESHOLD).toBe(2);
          expect(result.CIRCUIT_BREAKER_TIMEOUT).toBe(60000);
          expect(result.CIRCUIT_BREAKER_RESET_TIMEOUT).toBe(30000);
          expect(result.HTTP_TIMEOUT).toBe(5000);
          expect(result.HTTP_MAX_REDIRECTS).toBe(5);
          expect(result.LOG_LEVEL).toBe('info');
          expect(result.CORS_ORIGINS).toBe('*');

          expect(result.CUSTOMER_SERVICE_URL).toBe(customerUrl);
          expect(result.ACCOUNT_SERVICE_URL).toBe(accountUrl);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('should fail to validate with invalid configuration', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: -1000, max: 0 }),
        async (invalidPort) => {
          const config = {
            PORT: invalidPort,
            CUSTOMER_SERVICE_URL: 'http://localhost:8081',
            ACCOUNT_SERVICE_URL: 'http://localhost:8082',
          };

          expect(() => validate(config)).toThrow('Configuration validation failed');
        },
      ),
      { numRuns: 100 },
    );
  });

  it('should fail to validate with invalid URLs', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 20 }).filter((s) => s.includes(' ')),
        async (invalidUrl) => {
          const config = {
            CUSTOMER_SERVICE_URL: invalidUrl,
            ACCOUNT_SERVICE_URL: 'http://localhost:8082',
          };

          expect(() => validate(config)).toThrow();
        },
      ),
      { numRuns: 100 },
    );
  });

  it('should fail to validate with invalid thresholds', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: -100, max: 0 }),
        async (invalidThreshold) => {
          const config = {
            CUSTOMER_SERVICE_URL: 'http://localhost:8081',
            ACCOUNT_SERVICE_URL: 'http://localhost:8082',
            CIRCUIT_BREAKER_FAILURE_THRESHOLD: invalidThreshold,
          };

          expect(() => validate(config)).toThrow('Configuration validation failed');
        },
      ),
      { numRuns: 100 },
    );
  });

  it('should accept valid environment values', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('development', 'production', 'test'),
        fc.constantFrom('debug', 'info', 'warn', 'error'),
        async (nodeEnv, logLevel) => {
          const config = {
            NODE_ENV: nodeEnv,
            LOG_LEVEL: logLevel,
            CUSTOMER_SERVICE_URL: 'http://localhost:8081',
            ACCOUNT_SERVICE_URL: 'http://localhost:8082',
          };

          const result = validate(config);

          expect(result.NODE_ENV).toBe(nodeEnv);
          expect(result.LOG_LEVEL).toBe(logLevel);
        },
      ),
      { numRuns: 100 },
    );
  });
});
