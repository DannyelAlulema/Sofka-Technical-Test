import { Controller, Get, Inject } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import type { ICircuitBreakerPort } from '../circuit-breaker/domain/ports/circuit-breaker.port';
import { CircuitState } from '../circuit-breaker/domain/models/circuit-state.enum';

interface ServiceHealth {
  name: string;
  status: 'healthy' | 'unhealthy';
  circuitBreakerState: CircuitState;
}

interface HealthCheckResponse {
  status: 'ok' | 'degraded';
  timestamp: string;
  uptime: number;
  services: ServiceHealth[];
}

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    @Inject('ICircuitBreakerPort')
    private readonly circuitBreaker: ICircuitBreakerPort,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({
    status: 200,
    description: 'All services are healthy',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
        timestamp: { type: 'string', example: '2024-01-15T10:30:00.000Z' },
        uptime: { type: 'number', example: 12345.67 },
        services: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', example: 'customer-service' },
              status: { type: 'string', example: 'healthy' },
              circuitBreakerState: { type: 'string', example: 'CLOSED' },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 503,
    description: 'One or more services are unhealthy',
  })
  check(): HealthCheckResponse {
    const customerServiceState = this.circuitBreaker.getState('customer-service');
    const accountServiceState = this.circuitBreaker.getState('account-service');

    const services: ServiceHealth[] = [
      {
        name: 'customer-service',
        status: customerServiceState === CircuitState.CLOSED ? 'healthy' : 'unhealthy',
        circuitBreakerState: customerServiceState,
      },
      {
        name: 'account-service',
        status: accountServiceState === CircuitState.CLOSED ? 'healthy' : 'unhealthy',
        circuitBreakerState: accountServiceState,
      },
    ];

    const allHealthy = services.every((service) => service.status === 'healthy');

    return {
      status: allHealthy ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      services,
    };
  }
}
