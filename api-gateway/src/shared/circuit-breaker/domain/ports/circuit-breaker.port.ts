import { CircuitState } from '../models/circuit-state.enum';

export interface ICircuitBreakerPort {
  execute<T>(
    serviceKey: string,
    operation: () => Promise<T>,
    fallback?: () => T,
  ): Promise<T>;

  getState(serviceKey: string): CircuitState;

  reset(serviceKey: string): void;
}
