import { Test, TestingModule } from '@nestjs/testing';
import { of, throwError } from 'rxjs';
import * as fc from 'fast-check';
import { LoggingInterceptor } from './logging.interceptor';
import { ILoggerPort } from '../logging/domain/ports/logger.port';

describe('LoggingInterceptor - Property Tests', () => {
  let interceptor: LoggingInterceptor;
  let logger: ILoggerPort;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LoggingInterceptor,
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

    interceptor = module.get<LoggingInterceptor>(LoggingInterceptor);
    logger = module.get<ILoggerPort>('ILoggerPort');
  });

  describe('Property 37: Request logging', () => {
    it('should log all incoming requests with method and URL', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom('GET', 'POST', 'PUT', 'DELETE', 'PATCH'),
          fc.string({ minLength: 1, maxLength: 200 }),
          async (method, url) => {
            jest.clearAllMocks();

            const mockExecutionContext = {
              switchToHttp: jest.fn().mockReturnValue({
                getRequest: () => ({
                  method,
                  url,
                }),
              }),
            };

            const mockCallHandler = {
              handle: jest.fn().mockReturnValue(of('test response')),
            };

            await new Promise<void>((resolve) => {
              interceptor
                .intercept(mockExecutionContext, mockCallHandler)
                .subscribe({
                  complete: () => {
                    expect(logger.log).toHaveBeenCalledWith(
                      `Incoming request: ${method} ${url}`,
                      'LoggingInterceptor',
                    );
                    resolve();
                  },
                });
            });
          },
        ),
        { numRuns: 100 },
      );
    });

    it('should log requests for all valid HTTP methods', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom('GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'),
          async (method) => {
            jest.clearAllMocks();

            const mockExecutionContext = {
              switchToHttp: jest.fn().mockReturnValue({
                getRequest: () => ({
                  method,
                  url: '/api/test',
                }),
              }),
            };

            const mockCallHandler = {
              handle: jest.fn().mockReturnValue(of('test response')),
            };

            await new Promise<void>((resolve) => {
              interceptor
                .intercept(mockExecutionContext, mockCallHandler)
                .subscribe({
                  complete: () => {
                    const logCall = (logger.log as jest.Mock).mock.calls.find(
                      (call) => call[0].includes('Incoming request'),
                    );
                    expect(logCall).toBeDefined();
                    expect(logCall[0]).toContain(method);
                    resolve();
                  },
                });
            });
          },
        ),
        { numRuns: 100 },
      );
    });
  });

  describe('Property 38: Response logging', () => {
    it('should log successful request completion with response time for all requests', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom('GET', 'POST', 'PUT', 'DELETE'),
          fc.string({ minLength: 1, maxLength: 200 }),
          async (method, url) => {
            jest.clearAllMocks();

            const mockExecutionContext = {
              switchToHttp: jest.fn().mockReturnValue({
                getRequest: () => ({
                  method,
                  url,
                }),
              }),
            };

            const mockCallHandler = {
              handle: jest.fn().mockReturnValue(of('test response')),
            };

            await new Promise<void>((resolve) => {
              interceptor
                .intercept(mockExecutionContext, mockCallHandler)
                .subscribe({
                  complete: () => {
                    const completionLog = (logger.log as jest.Mock).mock.calls.find(
                      (call) => call[0].includes('Request completed'),
                    );
                    expect(completionLog).toBeDefined();
                    expect(completionLog[0]).toContain(method);
                    expect(completionLog[0]).toContain(url);
                    expect(completionLog[0]).toMatch(/\d+ms/);
                    resolve();
                  },
                });
            });
          },
        ),
        { numRuns: 100 },
      );
    });

    it('should always include response time in milliseconds', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom('GET', 'POST', 'PUT', 'DELETE'),
          async (method) => {
            jest.clearAllMocks();

            const mockExecutionContext = {
              switchToHttp: jest.fn().mockReturnValue({
                getRequest: () => ({
                  method,
                  url: '/api/test',
                }),
              }),
            };

            const mockCallHandler = {
              handle: jest.fn().mockReturnValue(of('test response')),
            };

            await new Promise<void>((resolve) => {
              interceptor
                .intercept(mockExecutionContext, mockCallHandler)
                .subscribe({
                  complete: () => {
                    const completionLog = (logger.log as jest.Mock).mock.calls.find(
                      (call) => call[0].includes('Request completed'),
                    );
                    expect(completionLog).toBeDefined();

                    const match = completionLog[0].match(/(\d+)ms/);
                    expect(match).toBeDefined();

                    const responseTime = parseInt(match[1], 10);
                    expect(responseTime).toBeGreaterThanOrEqual(0);
                    expect(responseTime).toBeLessThan(1000);
                    resolve();
                  },
                });
            });
          },
        ),
        { numRuns: 100 },
      );
    });
  });

  describe('Error logging properties', () => {
    it('should log failed requests with error details for all error types', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 100 }),
          fc.constantFrom('GET', 'POST', 'PUT', 'DELETE'),
          async (errorMessage, method) => {
            jest.clearAllMocks();

            const mockExecutionContext = {
              switchToHttp: jest.fn().mockReturnValue({
                getRequest: () => ({
                  method,
                  url: '/api/test',
                }),
              }),
            };

            const error = new Error(errorMessage);
            error.stack = `Error: ${errorMessage}\n    at test.js:1:1`;

            const mockCallHandler = {
              handle: jest.fn().mockReturnValue(throwError(() => error)),
            };

            await new Promise<void>((resolve) => {
              interceptor
                .intercept(mockExecutionContext, mockCallHandler)
                .subscribe({
                  error: () => {
                    expect(logger.error).toHaveBeenCalledWith(
                      expect.stringMatching(/Request failed/),
                      error.stack,
                      'LoggingInterceptor',
                    );

                    const errorLog = (logger.error as jest.Mock).mock.calls[0];
                    expect(errorLog[0]).toContain(method);
                    expect(errorLog[0]).toContain('/api/test');
                    expect(errorLog[0]).toMatch(/\d+ms/);
                    resolve();
                  },
                });
            });
          },
        ),
        { numRuns: 100 },
      );
    });
  });

  describe('Request flow properties', () => {
    it('should always call the next handler for all requests', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom('GET', 'POST', 'PUT', 'DELETE'),
          fc.string({ minLength: 1, maxLength: 200 }),
          async (method, url) => {
            jest.clearAllMocks();

            const mockExecutionContext = {
              switchToHttp: jest.fn().mockReturnValue({
                getRequest: () => ({
                  method,
                  url,
                }),
              }),
            };

            const mockCallHandler = {
              handle: jest.fn().mockReturnValue(of('test response')),
            };

            await new Promise<void>((resolve) => {
              interceptor
                .intercept(mockExecutionContext, mockCallHandler)
                .subscribe({
                  complete: () => {
                    expect(mockCallHandler.handle).toHaveBeenCalled();
                    resolve();
                  },
                });
            });
          },
        ),
        { numRuns: 100 },
      );
    });

    it('should preserve response data for all successful requests', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.anything(),
          async (responseData) => {
            jest.clearAllMocks();

            const mockExecutionContext = {
              switchToHttp: jest.fn().mockReturnValue({
                getRequest: () => ({
                  method: 'GET',
                  url: '/api/test',
                }),
              }),
            };

            const mockCallHandler = {
              handle: jest.fn().mockReturnValue(of(responseData)),
            };

            await new Promise<void>((resolve) => {
              interceptor
                .intercept(mockExecutionContext, mockCallHandler)
                .subscribe({
                  next: (data) => {
                    expect(data).toEqual(responseData);
                    resolve();
                  },
                });
            });
          },
        ),
        { numRuns: 100 },
      );
    });
  });
});
