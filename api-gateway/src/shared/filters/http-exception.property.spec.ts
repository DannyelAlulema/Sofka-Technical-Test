import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import * as fc from 'fast-check';
import { HttpExceptionFilter } from './http-exception.filter';
import { ILoggerPort } from '../logging/domain/ports/logger.port';

describe('HttpExceptionFilter - Property Tests', () => {
  let filter: HttpExceptionFilter;
  let logger: ILoggerPort;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HttpExceptionFilter,
        {
          provide: 'ILoggerPort',
          useValue: {
            log: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
          },
        },
      ],
    }).compile();

    filter = module.get<HttpExceptionFilter>(HttpExceptionFilter);
    logger = module.get<ILoggerPort>('ILoggerPort');
  });

  describe('Property 14: Error forwarding', () => {
    it('should preserve error status codes for all HTTP exceptions', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 400, max: 599 }),
          fc.string({ minLength: 1, maxLength: 100 }),
          fc.string({ minLength: 1, maxLength: 200 }),
          async (statusCode, errorMessage, requestPath) => {
            jest.clearAllMocks();

            const mockResponse = {
              status: jest.fn().mockReturnThis(),
              json: jest.fn().mockReturnThis(),
            };

            const mockRequest = {
              url: requestPath,
              method: 'GET',
            };

            const mockArgumentsHost = {
              switchToHttp: jest.fn().mockReturnValue({
                getResponse: () => mockResponse,
                getRequest: () => mockRequest,
              }),
            };

            const exception = new HttpException(errorMessage, statusCode);

            filter.catch(exception, mockArgumentsHost);

            // Verify status code is preserved
            expect(mockResponse.status).toHaveBeenCalledWith(statusCode);

            // Verify error message is preserved
            const jsonCall = mockResponse.json.mock.calls[0][0];
            expect(jsonCall.statusCode).toBe(statusCode);
            expect(jsonCall.message).toBe(errorMessage);
          },
        ),
        { numRuns: 100 },
      );
    });

    it('should preserve error messages for all exceptions', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 200 }),
          async (errorMessage) => {
            jest.clearAllMocks();

            const mockResponse = {
              status: jest.fn().mockReturnThis(),
              json: jest.fn().mockReturnThis(),
            };

            const mockRequest = {
              url: '/api/test',
              method: 'POST',
            };

            const mockArgumentsHost = {
              switchToHttp: jest.fn().mockReturnValue({
                getResponse: () => mockResponse,
                getRequest: () => mockRequest,
              }),
            };

            const error = new Error(errorMessage);

            filter.catch(error, mockArgumentsHost);

            // Verify error message is preserved
            const jsonCall = mockResponse.json.mock.calls[0][0];
            expect(jsonCall.message).toBe(errorMessage);
          },
        ),
        { numRuns: 100 },
      );
    });
  });

  describe('Property 19: Service unavailable handling', () => {
    it('should handle 503 Service Unavailable errors consistently', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 100 }),
          fc.string({ minLength: 1, maxLength: 200 }),
          async (errorMessage, requestPath) => {
            jest.clearAllMocks();

            const mockResponse = {
              status: jest.fn().mockReturnThis(),
              json: jest.fn().mockReturnThis(),
            };

            const mockRequest = {
              url: requestPath,
              method: 'GET',
            };

            const mockArgumentsHost = {
              switchToHttp: jest.fn().mockReturnValue({
                getResponse: () => mockResponse,
                getRequest: () => mockRequest,
              }),
            };

            const exception = new HttpException(
              errorMessage,
              HttpStatus.SERVICE_UNAVAILABLE,
            );

            filter.catch(exception, mockArgumentsHost);

            // Verify 503 status is returned
            expect(mockResponse.status).toHaveBeenCalledWith(
              HttpStatus.SERVICE_UNAVAILABLE,
            );

            // Verify error response structure
            const jsonCall = mockResponse.json.mock.calls[0][0];
            expect(jsonCall.statusCode).toBe(HttpStatus.SERVICE_UNAVAILABLE);
            expect(jsonCall.message).toBe(errorMessage);
            expect(jsonCall.path).toBe(requestPath);
            expect(jsonCall.timestamp).toBeDefined();
          },
        ),
        { numRuns: 100 },
      );
    });
  });

  describe('Property 20: Timeout handling', () => {
    it('should handle 504 Gateway Timeout errors consistently', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 100 }),
          fc.constantFrom('GET', 'POST', 'PUT', 'DELETE'),
          async (errorMessage, method) => {
            jest.clearAllMocks();

            const mockResponse = {
              status: jest.fn().mockReturnThis(),
              json: jest.fn().mockReturnThis(),
            };

            const mockRequest = {
              url: '/api/test',
              method,
            };

            const mockArgumentsHost = {
              switchToHttp: jest.fn().mockReturnValue({
                getResponse: () => mockResponse,
                getRequest: () => mockRequest,
              }),
            };

            const exception = new HttpException(
              errorMessage,
              HttpStatus.GATEWAY_TIMEOUT,
            );

            filter.catch(exception, mockArgumentsHost);

            // Verify 504 status is returned
            expect(mockResponse.status).toHaveBeenCalledWith(
              HttpStatus.GATEWAY_TIMEOUT,
            );

            // Verify error response structure
            const jsonCall = mockResponse.json.mock.calls[0][0];
            expect(jsonCall.statusCode).toBe(HttpStatus.GATEWAY_TIMEOUT);
            expect(jsonCall.message).toBe(errorMessage);
            expect(jsonCall.method).toBe(method);
            expect(jsonCall.timestamp).toBeDefined();
          },
        ),
        { numRuns: 100 },
      );
    });
  });

  describe('Error response consistency', () => {
    it('should always include required fields in error response', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 400, max: 599 }),
          fc.string({ minLength: 1, maxLength: 100 }),
          fc.string({ minLength: 1, maxLength: 200 }),
          fc.constantFrom('GET', 'POST', 'PUT', 'DELETE', 'PATCH'),
          async (statusCode, errorMessage, requestPath, method) => {
            jest.clearAllMocks();

            const mockResponse = {
              status: jest.fn().mockReturnThis(),
              json: jest.fn().mockReturnThis(),
            };

            const mockRequest = {
              url: requestPath,
              method,
            };

            const mockArgumentsHost = {
              switchToHttp: jest.fn().mockReturnValue({
                getResponse: () => mockResponse,
                getRequest: () => mockRequest,
              }),
            };

            const exception = new HttpException(errorMessage, statusCode);

            filter.catch(exception, mockArgumentsHost);

            // Verify all required fields are present
            const jsonCall = mockResponse.json.mock.calls[0][0];
            expect(jsonCall).toHaveProperty('statusCode');
            expect(jsonCall).toHaveProperty('timestamp');
            expect(jsonCall).toHaveProperty('path');
            expect(jsonCall).toHaveProperty('method');
            expect(jsonCall).toHaveProperty('message');
            expect(jsonCall).toHaveProperty('error');

            // Verify field types
            expect(typeof jsonCall.statusCode).toBe('number');
            expect(typeof jsonCall.timestamp).toBe('string');
            expect(typeof jsonCall.path).toBe('string');
            expect(typeof jsonCall.method).toBe('string');
            expect(typeof jsonCall.message).toBe('string');
            expect(typeof jsonCall.error).toBe('string');
          },
        ),
        { numRuns: 100 },
      );
    });
  });
});
