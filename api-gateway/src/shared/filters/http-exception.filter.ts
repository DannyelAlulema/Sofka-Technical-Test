import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import { Response } from 'express';
import type { ILoggerPort } from '../logging/domain/ports/logger.port';

/**
 * Global exception filter that catches all exceptions and transforms them
 * into consistent HTTP responses with proper logging.
 * 
 * Handles:
 * - NestJS HttpExceptions
 * - Axios errors from downstream services
 * - Network errors (ECONNREFUSED, ETIMEDOUT)
 * - Circuit breaker exceptions
 * - Generic errors
 * 
 * All errors are logged with full context for debugging.
 * 
 * @example
 * ```typescript
 * // In app.module.ts
 * app.useGlobalFilters(new HttpExceptionFilter(logger));
 * ```
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(
    @Inject('ILoggerPort')
    private readonly logger: ILoggerPort,
  ) {}

  /**
   * Catches and processes all exceptions thrown in the application.
   * Transforms exceptions into consistent HTTP responses and logs errors.
   * 
   * @param exception - The exception that was thrown
   * @param host - ArgumentsHost providing access to request/response
   */
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let error = 'Internal Server Error';

    // Handle NestJS HttpExceptions
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        message =
          (exceptionResponse as any).message || exception.message;
        error = (exceptionResponse as any).error || error;
      }
    } else if (this.isAxiosError(exception)) {
      // Handle Axios errors from backend services
      // Preserves original HTTP status codes from downstream services
      const axiosError = exception as any;
      if (axiosError.response) {
        status = axiosError.response.status;
        message = axiosError.response.data?.message || axiosError.message;
        error = axiosError.response.statusText || 'Backend Error';
      } else if (axiosError.code === 'ECONNREFUSED') {
        // Service is down or unreachable
        status = HttpStatus.SERVICE_UNAVAILABLE;
        message = 'Service temporarily unavailable';
        error = 'Service Unavailable';
      } else if (axiosError.code === 'ETIMEDOUT') {
        status = HttpStatus.GATEWAY_TIMEOUT;
        message = 'Service request timeout';
        error = 'Gateway Timeout';
      } else {
        message = axiosError.message;
      }
      this.logger.error(
        `Unhandled exception: ${message}`,
        axiosError.stack || '',
        'HttpExceptionFilter',
      );
    } else if (exception instanceof Error) {
      message = exception.message;
      this.logger.error(
        `Unhandled exception: ${message}`,
        exception.stack || '',
        'HttpExceptionFilter',
      );
    }

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      error,
      message,
    };

    this.logger.error(
      `HTTP ${status} Error: ${message} - ${request.method} ${request.url}`,
      '',
      'HttpExceptionFilter',
    );

    response.status(status).json(errorResponse);
  }

  /**
   * Type guard to check if an error is an Axios error.
   * Axios errors have special handling to preserve HTTP status codes
   * from downstream services.
   * 
   * @param error - Error to check
   * @returns True if error is an Axios error
   */
  private isAxiosError(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'isAxiosError' in error &&
      (error as any).isAxiosError === true
    );
  }
}
