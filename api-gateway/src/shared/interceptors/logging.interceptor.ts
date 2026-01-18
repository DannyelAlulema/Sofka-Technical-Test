import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Inject,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import type { ILoggerPort } from '../logging/domain/ports/logger.port';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(
    @Inject('ILoggerPort')
    private readonly logger: ILoggerPort,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;
    const now = Date.now();

    this.logger.log(
      `Incoming request: ${method} ${url}`,
      'LoggingInterceptor',
    );

    return next.handle().pipe(
      tap({
        next: () => {
          const responseTime = Date.now() - now;
          this.logger.log(
            `Request completed: ${method} ${url} - ${responseTime}ms`,
            'LoggingInterceptor',
          );
        },
        error: (error) => {
          const responseTime = Date.now() - now;
          this.logger.error(
            `Request failed: ${method} ${url} - ${responseTime}ms`,
            error.stack || '',
            'LoggingInterceptor',
          );
        },
      }),
    );
  }
}
