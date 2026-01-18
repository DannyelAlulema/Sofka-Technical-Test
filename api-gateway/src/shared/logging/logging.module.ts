import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LoggerAdapter } from './infrastructure/adapters/logger.adapter';

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: 'ILoggerPort',
      useClass: LoggerAdapter,
    },
  ],
  exports: ['ILoggerPort'],
})
export class LoggingModule {}
