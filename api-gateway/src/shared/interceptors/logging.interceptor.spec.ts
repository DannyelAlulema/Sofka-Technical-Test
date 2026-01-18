import { Test, TestingModule } from '@nestjs/testing';
import { of, throwError } from 'rxjs';
import { LoggingInterceptor } from './logging.interceptor';
import { ILoggerPort } from '../logging/domain/ports/logger.port';

describe('LoggingInterceptor', () => {
  let interceptor: LoggingInterceptor;
  let logger: ILoggerPort;
  let mockExecutionContext: any;
  let mockCallHandler: any;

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

    mockExecutionContext = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: () => ({
          method: 'GET',
          url: '/api/test',
        }),
      }),
    };

    mockCallHandler = {
      handle: jest.fn(),
    };
  });

  it('should be defined', () => {
    expect(interceptor).toBeDefined();
  });

  describe('Request logging', () => {
    it('should log incoming request', (done) => {
      mockCallHandler.handle.mockReturnValue(of('test response'));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        complete: () => {
          expect(logger.log).toHaveBeenCalledWith(
            'Incoming request: GET /api/test',
            'LoggingInterceptor',
          );
          done();
        },
      });
    });

    it('should log POST requests', (done) => {
      mockExecutionContext.switchToHttp.mockReturnValue({
        getRequest: () => ({
          method: 'POST',
          url: '/api/customers',
        }),
      });
      mockCallHandler.handle.mockReturnValue(of('test response'));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        complete: () => {
          expect(logger.log).toHaveBeenCalledWith(
            'Incoming request: POST /api/customers',
            'LoggingInterceptor',
          );
          done();
        },
      });
    });

    it('should log PUT requests', (done) => {
      mockExecutionContext.switchToHttp.mockReturnValue({
        getRequest: () => ({
          method: 'PUT',
          url: '/api/customers/1',
        }),
      });
      mockCallHandler.handle.mockReturnValue(of('test response'));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        complete: () => {
          expect(logger.log).toHaveBeenCalledWith(
            'Incoming request: PUT /api/customers/1',
            'LoggingInterceptor',
          );
          done();
        },
      });
    });

    it('should log DELETE requests', (done) => {
      mockExecutionContext.switchToHttp.mockReturnValue({
        getRequest: () => ({
          method: 'DELETE',
          url: '/api/customers/1',
        }),
      });
      mockCallHandler.handle.mockReturnValue(of('test response'));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        complete: () => {
          expect(logger.log).toHaveBeenCalledWith(
            'Incoming request: DELETE /api/customers/1',
            'LoggingInterceptor',
          );
          done();
        },
      });
    });
  });

  describe('Response logging', () => {
    it('should log successful request completion with response time', (done) => {
      mockCallHandler.handle.mockReturnValue(of('test response'));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        complete: () => {
          expect(logger.log).toHaveBeenCalledWith(
            expect.stringMatching(/Request completed: GET \/api\/test - \d+ms/),
            'LoggingInterceptor',
          );
          done();
        },
      });
    });

    it('should measure response time accurately', (done) => {
      mockCallHandler.handle.mockReturnValue(of('test response'));

      const startTime = Date.now();
      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        complete: () => {
          const endTime = Date.now();
          const logCall = (logger.log as jest.Mock).mock.calls.find((call) =>
            call[0].includes('Request completed'),
          );
          expect(logCall).toBeDefined();

          const loggedTime = parseInt(
            logCall[0].match(/(\d+)ms/)[1],
            10,
          );
          expect(loggedTime).toBeGreaterThanOrEqual(0);
          expect(loggedTime).toBeLessThanOrEqual(endTime - startTime + 10);
          done();
        },
      });
    });
  });

  describe('Error logging', () => {
    it('should log failed requests with error details', (done) => {
      const error = new Error('Test error');
      error.stack = 'Error stack trace';
      mockCallHandler.handle.mockReturnValue(throwError(() => error));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        error: () => {
          expect(logger.error).toHaveBeenCalledWith(
            expect.stringMatching(/Request failed: GET \/api\/test - \d+ms/),
            'Error stack trace',
            'LoggingInterceptor',
          );
          done();
        },
      });
    });

    it('should log error with response time', (done) => {
      const error = new Error('Test error');
      mockCallHandler.handle.mockReturnValue(throwError(() => error));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        error: () => {
          const errorCall = (logger.error as jest.Mock).mock.calls[0];
          expect(errorCall[0]).toMatch(/Request failed: GET \/api\/test - \d+ms/);
          done();
        },
      });
    });

    it('should handle errors without stack trace', (done) => {
      const error = new Error('Test error');
      delete error.stack;
      mockCallHandler.handle.mockReturnValue(throwError(() => error));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        error: () => {
          expect(logger.error).toHaveBeenCalledWith(
            expect.stringMatching(/Request failed/),
            '',
            'LoggingInterceptor',
          );
          done();
        },
      });
    });
  });

  describe('Request flow', () => {
    it('should call next handler', (done) => {
      mockCallHandler.handle.mockReturnValue(of('test response'));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        complete: () => {
          expect(mockCallHandler.handle).toHaveBeenCalled();
          done();
        },
      });
    });

    it('should pass through response data', (done) => {
      const testData = { id: 1, name: 'Test' };
      mockCallHandler.handle.mockReturnValue(of(testData));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (data) => {
          expect(data).toEqual(testData);
          done();
        },
      });
    });

    it('should propagate errors', (done) => {
      const error = new Error('Test error');
      mockCallHandler.handle.mockReturnValue(throwError(() => error));

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        error: (err) => {
          expect(err).toBe(error);
          done();
        },
      });
    });
  });
});
