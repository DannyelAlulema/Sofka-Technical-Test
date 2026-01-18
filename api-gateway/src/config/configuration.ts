export default () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  customerServiceUrl:
    process.env.CUSTOMER_SERVICE_URL || 'http://localhost:8081',
  accountServiceUrl:
    process.env.ACCOUNT_SERVICE_URL || 'http://localhost:8082',
  circuitBreaker: {
    failureThreshold: parseInt(
      process.env.CIRCUIT_BREAKER_FAILURE_THRESHOLD || '5',
      10,
    ),
    successThreshold: parseInt(
      process.env.CIRCUIT_BREAKER_SUCCESS_THRESHOLD || '2',
      10,
    ),
    timeout: parseInt(process.env.CIRCUIT_BREAKER_TIMEOUT || '60000', 10),
    resetTimeout: parseInt(
      process.env.CIRCUIT_BREAKER_RESET_TIMEOUT || '30000',
      10,
    ),
  },
  http: {
    timeout: parseInt(process.env.HTTP_TIMEOUT || '5000', 10),
    maxRedirects: parseInt(process.env.HTTP_MAX_REDIRECTS || '5', 10),
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
  cors: {
    origins: process.env.CORS_ORIGINS || '*',
  },
});
