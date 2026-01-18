import 'reflect-metadata';
import { validate, EnvironmentVariables } from './validation.schema';

describe('Configuration Validation', () => {
  describe('validate', () => {
    it('should validate correct configuration', () => {
      const config = {
        PORT: 3000,
        NODE_ENV: 'development',
        CUSTOMER_SERVICE_URL: 'http://localhost:8081',
        ACCOUNT_SERVICE_URL: 'http://localhost:8082',
        CIRCUIT_BREAKER_FAILURE_THRESHOLD: 5,
        CIRCUIT_BREAKER_SUCCESS_THRESHOLD: 2,
        CIRCUIT_BREAKER_TIMEOUT: 60000,
        CIRCUIT_BREAKER_RESET_TIMEOUT: 30000,
        HTTP_TIMEOUT: 5000,
        HTTP_MAX_REDIRECTS: 5,
        LOG_LEVEL: 'info',
        CORS_ORIGINS: '*',
      };

      const result = validate(config);

      expect(result).toBeInstanceOf(EnvironmentVariables);
      expect(result.PORT).toBe(3000);
      expect(result.CUSTOMER_SERVICE_URL).toBe('http://localhost:8081');
    });

    it('should use default values when not provided', () => {
      const config = {
        CUSTOMER_SERVICE_URL: 'http://localhost:8081',
        ACCOUNT_SERVICE_URL: 'http://localhost:8082',
      };

      const result = validate(config);

      expect(result.PORT).toBe(3000);
      expect(result.NODE_ENV).toBe('development');
      expect(result.CIRCUIT_BREAKER_FAILURE_THRESHOLD).toBe(5);
      expect(result.CIRCUIT_BREAKER_SUCCESS_THRESHOLD).toBe(2);
      expect(result.HTTP_TIMEOUT).toBe(5000);
      expect(result.LOG_LEVEL).toBe('info');
    });

    it('should convert string numbers to numbers', () => {
      const config = {
        PORT: '4000',
        CUSTOMER_SERVICE_URL: 'http://localhost:8081',
        ACCOUNT_SERVICE_URL: 'http://localhost:8082',
        CIRCUIT_BREAKER_FAILURE_THRESHOLD: '10',
        HTTP_TIMEOUT: '3000',
      };

      const result = validate(config);

      expect(typeof result.PORT).toBe('number');
      expect(result.PORT).toBe(4000);
      expect(typeof result.CIRCUIT_BREAKER_FAILURE_THRESHOLD).toBe('number');
      expect(result.CIRCUIT_BREAKER_FAILURE_THRESHOLD).toBe(10);
    });

    it('should throw error for missing required CUSTOMER_SERVICE_URL', () => {
      const config = {
        ACCOUNT_SERVICE_URL: 'http://localhost:8082',
      };

      expect(() => validate(config)).toThrow('Configuration validation failed');
      expect(() => validate(config)).toThrow('CUSTOMER_SERVICE_URL');
    });

    it('should throw error for missing required ACCOUNT_SERVICE_URL', () => {
      const config = {
        CUSTOMER_SERVICE_URL: 'http://localhost:8081',
      };

      expect(() => validate(config)).toThrow('Configuration validation failed');
      expect(() => validate(config)).toThrow('ACCOUNT_SERVICE_URL');
    });

    it('should throw error for invalid PORT (too low)', () => {
      const config = {
        PORT: 0,
        CUSTOMER_SERVICE_URL: 'http://localhost:8081',
        ACCOUNT_SERVICE_URL: 'http://localhost:8082',
      };

      expect(() => validate(config)).toThrow('Configuration validation failed');
      expect(() => validate(config)).toThrow('PORT');
    });

    it('should throw error for invalid PORT (too high)', () => {
      const config = {
        PORT: 70000,
        CUSTOMER_SERVICE_URL: 'http://localhost:8081',
        ACCOUNT_SERVICE_URL: 'http://localhost:8082',
      };

      expect(() => validate(config)).toThrow('Configuration validation failed');
      expect(() => validate(config)).toThrow('PORT');
    });

    it('should throw error for invalid NODE_ENV', () => {
      const config = {
        NODE_ENV: 'invalid',
        CUSTOMER_SERVICE_URL: 'http://localhost:8081',
        ACCOUNT_SERVICE_URL: 'http://localhost:8082',
      };

      expect(() => validate(config)).toThrow('Configuration validation failed');
      expect(() => validate(config)).toThrow('NODE_ENV');
    });

    it('should throw error for invalid CUSTOMER_SERVICE_URL', () => {
      const config = {
        CUSTOMER_SERVICE_URL: 'invalid url with spaces',
        ACCOUNT_SERVICE_URL: 'http://localhost:8082',
      };

      expect(() => validate(config)).toThrow('Configuration validation failed');
      expect(() => validate(config)).toThrow('CUSTOMER_SERVICE_URL');
    });

    it('should throw error for invalid ACCOUNT_SERVICE_URL', () => {
      const config = {
        CUSTOMER_SERVICE_URL: 'http://localhost:8081',
        ACCOUNT_SERVICE_URL: 'invalid url with spaces',
      };

      expect(() => validate(config)).toThrow('Configuration validation failed');
      expect(() => validate(config)).toThrow('ACCOUNT_SERVICE_URL');
    });

    it('should throw error for invalid LOG_LEVEL', () => {
      const config = {
        LOG_LEVEL: 'invalid',
        CUSTOMER_SERVICE_URL: 'http://localhost:8081',
        ACCOUNT_SERVICE_URL: 'http://localhost:8082',
      };

      expect(() => validate(config)).toThrow('Configuration validation failed');
      expect(() => validate(config)).toThrow('LOG_LEVEL');
    });

    it('should throw error for invalid CIRCUIT_BREAKER_FAILURE_THRESHOLD (too low)', () => {
      const config = {
        CIRCUIT_BREAKER_FAILURE_THRESHOLD: 0,
        CUSTOMER_SERVICE_URL: 'http://localhost:8081',
        ACCOUNT_SERVICE_URL: 'http://localhost:8082',
      };

      expect(() => validate(config)).toThrow('Configuration validation failed');
      expect(() => validate(config)).toThrow('CIRCUIT_BREAKER_FAILURE_THRESHOLD');
    });

    it('should throw error for invalid HTTP_TIMEOUT (too low)', () => {
      const config = {
        HTTP_TIMEOUT: 500,
        CUSTOMER_SERVICE_URL: 'http://localhost:8081',
        ACCOUNT_SERVICE_URL: 'http://localhost:8082',
      };

      expect(() => validate(config)).toThrow('Configuration validation failed');
      expect(() => validate(config)).toThrow('HTTP_TIMEOUT');
    });

    it('should accept valid NODE_ENV values', () => {
      const envs = ['development', 'production', 'test'];

      envs.forEach((env) => {
        const config = {
          NODE_ENV: env,
          CUSTOMER_SERVICE_URL: 'http://localhost:8081',
          ACCOUNT_SERVICE_URL: 'http://localhost:8082',
        };

        const result = validate(config);
        expect(result.NODE_ENV).toBe(env);
      });
    });

    it('should accept valid LOG_LEVEL values', () => {
      const levels = ['debug', 'info', 'warn', 'error'];

      levels.forEach((level) => {
        const config = {
          LOG_LEVEL: level,
          CUSTOMER_SERVICE_URL: 'http://localhost:8081',
          ACCOUNT_SERVICE_URL: 'http://localhost:8082',
        };

        const result = validate(config);
        expect(result.LOG_LEVEL).toBe(level);
      });
    });

    it('should accept URLs without TLD', () => {
      const config = {
        CUSTOMER_SERVICE_URL: 'http://customer-service:8081',
        ACCOUNT_SERVICE_URL: 'http://account-service:8082',
      };

      const result = validate(config);
      expect(result.CUSTOMER_SERVICE_URL).toBe('http://customer-service:8081');
      expect(result.ACCOUNT_SERVICE_URL).toBe('http://account-service:8082');
    });

    it('should validate all circuit breaker thresholds', () => {
      const config = {
        CUSTOMER_SERVICE_URL: 'http://localhost:8081',
        ACCOUNT_SERVICE_URL: 'http://localhost:8082',
        CIRCUIT_BREAKER_FAILURE_THRESHOLD: 10,
        CIRCUIT_BREAKER_SUCCESS_THRESHOLD: 3,
        CIRCUIT_BREAKER_TIMEOUT: 120000,
        CIRCUIT_BREAKER_RESET_TIMEOUT: 60000,
      };

      const result = validate(config);
      expect(result.CIRCUIT_BREAKER_FAILURE_THRESHOLD).toBe(10);
      expect(result.CIRCUIT_BREAKER_SUCCESS_THRESHOLD).toBe(3);
      expect(result.CIRCUIT_BREAKER_TIMEOUT).toBe(120000);
      expect(result.CIRCUIT_BREAKER_RESET_TIMEOUT).toBe(60000);
    });
  });
});
