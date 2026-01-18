import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import configuration from './config/configuration';
import { validate } from './config/validation.schema';
import { CustomerModule } from './customer/customer.module';
import { AccountModule } from './account/account.module';
import { CircuitBreakerModule } from './shared/circuit-breaker/circuit-breaker.module';
import { LoggingModule } from './shared/logging/logging.module';
import { HealthModule } from './shared/health/health.module';
import { HttpExceptionFilter } from './shared/filters/http-exception.filter';
import { LoggingInterceptor } from './shared/interceptors/logging.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validate,
    }),
    CircuitBreakerModule,
    LoggingModule,
    CustomerModule,
    AccountModule,
    HealthModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
  ],
})
export class AppModule {}
