import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { CustomerController } from './infrastructure/controllers/customer.controller';
import { CustomerUseCases } from './application/customer.use-cases';
import { HttpCustomerServiceAdapter } from './infrastructure/adapters/http-customer-service.adapter';
import { CircuitBreakerModule } from '../shared/circuit-breaker/circuit-breaker.module';
import { LoggingModule } from '../shared/logging/logging.module';

@Module({
  imports: [HttpModule, ConfigModule, CircuitBreakerModule, LoggingModule],
  controllers: [CustomerController],
  providers: [
    CustomerUseCases,
    {
      provide: 'ICustomerServicePort',
      useClass: HttpCustomerServiceAdapter,
    },
  ],
  exports: [CustomerUseCases],
})
export class CustomerModule {}
