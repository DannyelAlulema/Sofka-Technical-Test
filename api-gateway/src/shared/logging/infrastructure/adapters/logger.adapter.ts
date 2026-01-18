import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ILoggerPort } from '../../domain/ports/logger.port';

@Injectable()
export class LoggerAdapter implements ILoggerPort {
  private readonly logger: Logger;
  private readonly logLevel: string;

  constructor(private readonly configService: ConfigService) {
    this.logger = new Logger('ApiGateway');
    this.logLevel = this.configService.get<string>('LOG_LEVEL', 'info');
  }

  log(message: string, context?: string): void {
    if (this.shouldLog('log')) {
      const timestamp = new Date().toISOString();
      const formattedMessage = this.formatMessage(
        'info',
        message,
        context,
        timestamp,
      );
      this.logger.log(formattedMessage, context);
    }
  }

  error(message: string, trace?: string, context?: string): void {
    if (this.shouldLog('error')) {
      const timestamp = new Date().toISOString();
      const formattedMessage = this.formatMessage(
        'error',
        message,
        context,
        timestamp,
      );
      this.logger.error(formattedMessage, trace, context);
    }
  }

  warn(message: string, context?: string): void {
    if (this.shouldLog('warn')) {
      const timestamp = new Date().toISOString();
      const formattedMessage = this.formatMessage(
        'warn',
        message,
        context,
        timestamp,
      );
      this.logger.warn(formattedMessage, context);
    }
  }

  debug(message: string, context?: string): void {
    if (this.shouldLog('debug')) {
      const timestamp = new Date().toISOString();
      const formattedMessage = this.formatMessage(
        'debug',
        message,
        context,
        timestamp,
      );
      this.logger.debug(formattedMessage, context);
    }
  }

  private formatMessage(
    level: string,
    message: string,
    context?: string,
    timestamp?: string,
  ): string {
    return JSON.stringify({
      timestamp,
      level,
      context: context || 'Application',
      message,
    });
  }

  private shouldLog(level: string): boolean {
    const levels: Record<string, number> = {
      debug: 0,
      info: 1,
      log: 1,
      warn: 2,
      error: 3,
    };

    const configuredLevel = levels[this.logLevel] ?? 1;
    const messageLevel = levels[level] ?? 1;

    return messageLevel >= configuredLevel;
  }
}
