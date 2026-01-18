import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { CircuitBreakerModule } from '../circuit-breaker/circuit-breaker.module';

@Module({
  imports: [CircuitBreakerModule],
  controllers: [HealthController],
})
export class HealthModule {}
