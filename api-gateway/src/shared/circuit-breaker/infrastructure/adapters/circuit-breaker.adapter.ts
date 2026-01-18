import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ICircuitBreakerPort } from '../../domain/ports/circuit-breaker.port';
import { CircuitState } from '../../domain/models/circuit-state.enum';
import { CircuitBreakerConfig } from '../../domain/models/circuit-breaker-config.model';

/**
 * Internal state tracking for a circuit breaker instance
 */
interface CircuitBreakerState {
  state: CircuitState;
  failureCount: number;
  successCount: number;
  openedAt: number;
}

/**
 * Circuit Breaker implementation that prevents cascading failures
 * by monitoring service health and failing fast when services are down.
 * 
 * The circuit breaker operates in three states:
 * - CLOSED: Normal operation, requests pass through
 * - OPEN: Service is failing, requests fail immediately
 * - HALF_OPEN: Testing if service has recovered
 * 
 * Each downstream service has its own isolated circuit breaker to ensure
 * that failures in one service don't affect others.
 * 
 * @example
 * ```typescript
 * const result = await circuitBreaker.execute(
 *   'customer-service',
 *   () => httpService.get('/customers'),
 *   () => [] // fallback value
 * );
 * ```
 */
@Injectable()
export class CircuitBreakerAdapter implements ICircuitBreakerPort {
  private readonly circuits: Map<string, CircuitBreakerState> = new Map();
  private readonly config: CircuitBreakerConfig;

  constructor(configService: ConfigService) {
    this.config = new CircuitBreakerConfig(
      configService.get<number>('CIRCUIT_BREAKER_FAILURE_THRESHOLD', 5),
      configService.get<number>('CIRCUIT_BREAKER_SUCCESS_THRESHOLD', 2),
      configService.get<number>('CIRCUIT_BREAKER_TIMEOUT', 60000),
      configService.get<number>('CIRCUIT_BREAKER_RESET_TIMEOUT', 30000),
    );
  }

  /**
   * Executes an operation with circuit breaker protection.
   * 
   * The circuit breaker will:
   * 1. Check if the circuit is OPEN and fail fast if so
   * 2. Transition to HALF_OPEN after timeout period
   * 3. Execute the operation and track success/failure
   * 4. Update circuit state based on results
   * 
   * @param serviceKey - Unique identifier for the service (e.g., 'customer-service')
   * @param operation - Async operation to execute
   * @param fallback - Optional fallback function to call when circuit is OPEN
   * @returns Result of the operation or fallback value
   * @throws ServiceUnavailableException if circuit is OPEN and no fallback provided
   * @throws Original error if operation fails
   */
  async execute<T>(
    serviceKey: string,
    operation: () => Promise<T>,
    fallback?: () => T,
  ): Promise<T> {
    const circuit = this.getOrCreateCircuit(serviceKey);

    // Check if circuit is OPEN
    if (circuit.state === CircuitState.OPEN) {
      // Attempt transition to HALF_OPEN after timeout
      if (Date.now() - circuit.openedAt >= this.config.resetTimeout) {
        circuit.state = CircuitState.HALF_OPEN;
        circuit.successCount = 0;
      } else {
        // Circuit still OPEN, use fallback or throw
        if (fallback) {
          return fallback();
        }
        throw new ServiceUnavailableException(
          `Circuit breaker is OPEN for ${serviceKey}`,
        );
      }
    }

    try {
      const result = await operation();
      this.onSuccess(circuit);
      return result;
    } catch (error) {
      this.onFailure(circuit);
      throw error;
    }
  }

  /**
   * Gets the current state of a circuit breaker.
   * 
   * @param serviceKey - Service identifier
   * @returns Current circuit state (CLOSED, OPEN, or HALF_OPEN)
   */
  getState(serviceKey: string): CircuitState {
    const circuit = this.circuits.get(serviceKey);
    return circuit?.state || CircuitState.CLOSED;
  }

  /**
   * Manually resets a circuit breaker to CLOSED state.
   * Useful for administrative operations or testing.
   * 
   * @param serviceKey - Service identifier to reset
   */
  reset(serviceKey: string): void {
    const circuit = this.circuits.get(serviceKey);
    if (circuit) {
      circuit.state = CircuitState.CLOSED;
      circuit.failureCount = 0;
      circuit.successCount = 0;
    }
  }

  /**
   * Gets or creates a circuit breaker state for a service.
   * Each service has its own isolated circuit breaker.
   * 
   * @param serviceKey - Service identifier
   * @returns Circuit breaker state
   */
  private getOrCreateCircuit(serviceKey: string): CircuitBreakerState {
    if (!this.circuits.has(serviceKey)) {
      this.circuits.set(serviceKey, {
        state: CircuitState.CLOSED,
        failureCount: 0,
        successCount: 0,
        openedAt: 0,
      });
    }
    return this.circuits.get(serviceKey)!;
  }

  /**
   * Handles successful operation execution.
   * Resets failure count and manages state transitions from HALF_OPEN to CLOSED.
   * 
   * @param circuit - Circuit breaker state to update
   */
  private onSuccess(circuit: CircuitBreakerState): void {
    circuit.failureCount = 0;

    if (circuit.state === CircuitState.HALF_OPEN) {
      circuit.successCount++;
      if (circuit.successCount >= this.config.successThreshold) {
        circuit.state = CircuitState.CLOSED;
        circuit.successCount = 0;
      }
    }
  }

  /**
   * Handles failed operation execution.
   * Increments failure count and transitions to OPEN state if threshold exceeded.
   * 
   * @param circuit - Circuit breaker state to update
   */
  private onFailure(circuit: CircuitBreakerState): void {
    circuit.failureCount++;
    circuit.successCount = 0;

    if (circuit.failureCount >= this.config.failureThreshold) {
      circuit.state = CircuitState.OPEN;
      circuit.openedAt = Date.now();
    }
  }
}
