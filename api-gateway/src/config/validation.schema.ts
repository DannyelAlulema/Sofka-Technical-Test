import {
  IsNumber,
  IsString,
  IsUrl,
  IsEnum,
  Min,
  Max,
  validateSync,
} from 'class-validator';
import { plainToClass } from 'class-transformer';

export class EnvironmentVariables {
  @IsNumber()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;

  @IsEnum(['development', 'production', 'test'])
  NODE_ENV: string = 'development';

  @IsUrl({ require_tld: false })
  CUSTOMER_SERVICE_URL!: string;

  @IsUrl({ require_tld: false })
  ACCOUNT_SERVICE_URL!: string;

  @IsNumber()
  @Min(1)
  CIRCUIT_BREAKER_FAILURE_THRESHOLD: number = 5;

  @IsNumber()
  @Min(1)
  CIRCUIT_BREAKER_SUCCESS_THRESHOLD: number = 2;

  @IsNumber()
  @Min(1000)
  CIRCUIT_BREAKER_TIMEOUT: number = 60000;

  @IsNumber()
  @Min(1000)
  CIRCUIT_BREAKER_RESET_TIMEOUT: number = 30000;

  @IsNumber()
  @Min(1000)
  HTTP_TIMEOUT: number = 5000;

  @IsNumber()
  @Min(0)
  HTTP_MAX_REDIRECTS: number = 5;

  @IsEnum(['debug', 'info', 'warn', 'error'])
  LOG_LEVEL: string = 'info';

  @IsString()
  CORS_ORIGINS: string = '*';
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToClass(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    const errorMessages = errors
      .map((error) => {
        const constraints = error.constraints
          ? Object.values(error.constraints).join(', ')
          : 'Unknown error';
        return `${error.property}: ${constraints}`;
      })
      .join('\n');

    throw new Error(`Configuration validation failed:\n${errorMessages}`);
  }

  return validatedConfig;
}
