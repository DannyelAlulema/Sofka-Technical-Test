import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { AccountController } from './infrastructure/controllers/account.controller';
import { MovementController } from './infrastructure/controllers/movement.controller';
import { ReportController } from './infrastructure/controllers/report.controller';
import { AccountUseCases } from './application/account.use-cases';
import { HttpAccountServiceAdapter } from './infrastructure/adapters/http-account-service.adapter';
import { CircuitBreakerModule } from '../shared/circuit-breaker/circuit-breaker.module';
import { LoggingModule } from '../shared/logging/logging.module';

@Module({
  imports: [HttpModule, ConfigModule, CircuitBreakerModule, LoggingModule],
  controllers: [AccountController, MovementController, ReportController],
  providers: [
    AccountUseCases,
    {
      provide: 'IAccountServicePort',
      useClass: HttpAccountServiceAdapter,
    },
  ],
  exports: [AccountUseCases],
})
export class AccountModule {}
