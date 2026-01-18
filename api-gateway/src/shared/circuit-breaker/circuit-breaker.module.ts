import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CircuitBreakerAdapter } from './infrastructure/adapters/circuit-breaker.adapter';

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: 'ICircuitBreakerPort',
      useClass: CircuitBreakerAdapter,
    },
  ],
  exports: ['ICircuitBreakerPort'],
})
export class CircuitBreakerModule {}
