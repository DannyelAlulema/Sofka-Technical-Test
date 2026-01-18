export class CircuitBreakerConfig {
  constructor(
    public readonly failureThreshold: number,
    public readonly successThreshold: number,
    public readonly timeout: number,
    public readonly resetTimeout: number,
  ) {}
}
