import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { LoggerAdapter } from './logger.adapter';

describe('LoggerAdapter', () => {
  let adapter: LoggerAdapter;
  let configService: ConfigService;
  let loggerSpy: jest.SpyInstance;
  let errorSpy: jest.SpyInstance;
  let warnSpy: jest.SpyInstance;
  let debugSpy: jest.SpyInstance;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LoggerAdapter,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultValue?: any) => {
              if (key === 'LOG_LEVEL') {
                return 'info';
              }
              return defaultValue;
            }),
          },
        },
      ],
    }).compile();

    adapter = module.get<LoggerAdapter>(LoggerAdapter);
    configService = module.get<ConfigService>(ConfigService);

    loggerSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    errorSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation();
    warnSpy = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    debugSpy = jest.spyOn(Logger.prototype, 'debug').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(adapter).toBeDefined();
  });

  describe('log', () => {
    it('should log message with structured format', () => {
      adapter.log('Test message', 'TestContext');

      expect(loggerSpy).toHaveBeenCalled();
      const loggedMessage = loggerSpy.mock.calls[0][0];
      const parsed = JSON.parse(loggedMessage);

      expect(parsed).toHaveProperty('timestamp');
      expect(parsed).toHaveProperty('level', 'info');
      expect(parsed).toHaveProperty('context', 'TestContext');
      expect(parsed).toHaveProperty('message', 'Test message');
    });

    it('should use default context when not provided', () => {
      adapter.log('Test message');

      expect(loggerSpy).toHaveBeenCalled();
      const loggedMessage = loggerSpy.mock.calls[0][0];
      const parsed = JSON.parse(loggedMessage);

      expect(parsed.context).toBe('Application');
    });

    it('should include timestamp in log', () => {
      adapter.log('Test message');

      const loggedMessage = loggerSpy.mock.calls[0][0];
      const parsed = JSON.parse(loggedMessage);

      expect(parsed.timestamp).toBeDefined();
      expect(typeof parsed.timestamp).toBe('string');
      expect(new Date(parsed.timestamp).getTime()).not.toBeNaN();
    });
  });

  describe('error', () => {
    it('should log error with trace', () => {
      adapter.error('Error message', 'Stack trace', 'ErrorContext');

      expect(errorSpy).toHaveBeenCalled();
      const loggedMessage = errorSpy.mock.calls[0][0];
      const trace = errorSpy.mock.calls[0][1];
      const context = errorSpy.mock.calls[0][2];

      const parsed = JSON.parse(loggedMessage);
      expect(parsed.level).toBe('error');
      expect(parsed.message).toBe('Error message');
      expect(trace).toBe('Stack trace');
      expect(context).toBe('ErrorContext');
    });

    it('should log error without trace', () => {
      adapter.error('Error message', undefined, 'ErrorContext');

      expect(errorSpy).toHaveBeenCalled();
      const trace = errorSpy.mock.calls[0][1];
      expect(trace).toBeUndefined();
    });
  });

  describe('warn', () => {
    it('should log warning with structured format', () => {
      adapter.warn('Warning message', 'WarnContext');

      expect(warnSpy).toHaveBeenCalled();
      const loggedMessage = warnSpy.mock.calls[0][0];
      const parsed = JSON.parse(loggedMessage);

      expect(parsed.level).toBe('warn');
      expect(parsed.message).toBe('Warning message');
      expect(parsed.context).toBe('WarnContext');
    });
  });

  describe('debug', () => {
    it('should not log debug when log level is info', () => {
      adapter.debug('Debug message', 'DebugContext');

      expect(debugSpy).not.toHaveBeenCalled();
    });

    it('should log debug when log level is debug', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          LoggerAdapter,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn((key: string, defaultValue?: any) => {
                if (key === 'LOG_LEVEL') {
                  return 'debug';
                }
                return defaultValue;
              }),
            },
          },
        ],
      }).compile();

      const debugAdapter = module.get<LoggerAdapter>(LoggerAdapter);
      debugAdapter.debug('Debug message', 'DebugContext');

      expect(debugSpy).toHaveBeenCalled();
      const loggedMessage = debugSpy.mock.calls[0][0];
      const parsed = JSON.parse(loggedMessage);

      expect(parsed.level).toBe('debug');
      expect(parsed.message).toBe('Debug message');
    });
  });

  describe('log level filtering', () => {
    it('should filter logs based on configured level - error only', async () => {
      jest.clearAllMocks();

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          LoggerAdapter,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn((key: string, defaultValue?: any) => {
                if (key === 'LOG_LEVEL') {
                  return 'error';
                }
                return defaultValue;
              }),
            },
          },
        ],
      }).compile();

      const errorAdapter = module.get<LoggerAdapter>(LoggerAdapter);

      jest.clearAllMocks();

      errorAdapter.debug('Debug message');
      errorAdapter.log('Info message');
      errorAdapter.warn('Warn message');
      errorAdapter.error('Error message');

      expect(debugSpy).not.toHaveBeenCalled();
      expect(loggerSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
      expect(errorSpy).toHaveBeenCalled();
    });

    it('should filter logs based on configured level - warn and above', async () => {
      jest.clearAllMocks();

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          LoggerAdapter,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn((key: string, defaultValue?: any) => {
                if (key === 'LOG_LEVEL') {
                  return 'warn';
                }
                return defaultValue;
              }),
            },
          },
        ],
      }).compile();

      const warnAdapter = module.get<LoggerAdapter>(LoggerAdapter);

      jest.clearAllMocks();

      warnAdapter.debug('Debug message');
      warnAdapter.log('Info message');
      warnAdapter.warn('Warn message');
      warnAdapter.error('Error message');

      expect(debugSpy).not.toHaveBeenCalled();
      expect(loggerSpy).not.toHaveBeenCalled();
      expect(warnSpy).toHaveBeenCalled();
      expect(errorSpy).toHaveBeenCalled();
    });

    it('should log all levels when configured to debug', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          LoggerAdapter,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn((key: string, defaultValue?: any) => {
                if (key === 'LOG_LEVEL') {
                  return 'debug';
                }
                return defaultValue;
              }),
            },
          },
        ],
      }).compile();

      const debugAdapter = module.get<LoggerAdapter>(LoggerAdapter);

      debugAdapter.debug('Debug message');
      debugAdapter.log('Info message');
      debugAdapter.warn('Warn message');
      debugAdapter.error('Error message');

      expect(debugSpy).toHaveBeenCalled();
      expect(loggerSpy).toHaveBeenCalled();
      expect(warnSpy).toHaveBeenCalled();
      expect(errorSpy).toHaveBeenCalled();
    });
  });

  describe('structured logging format', () => {
    it('should maintain consistent format across all log levels', () => {
      adapter.log('Info message', 'InfoContext');
      adapter.warn('Warn message', 'WarnContext');
      adapter.error('Error message', undefined, 'ErrorContext');

      const infoLog = JSON.parse(loggerSpy.mock.calls[0][0]);
      const warnLog = JSON.parse(warnSpy.mock.calls[0][0]);
      const errorLog = JSON.parse(errorSpy.mock.calls[0][0]);

      expect(infoLog).toHaveProperty('timestamp');
      expect(infoLog).toHaveProperty('level');
      expect(infoLog).toHaveProperty('context');
      expect(infoLog).toHaveProperty('message');

      expect(warnLog).toHaveProperty('timestamp');
      expect(warnLog).toHaveProperty('level');
      expect(warnLog).toHaveProperty('context');
      expect(warnLog).toHaveProperty('message');

      expect(errorLog).toHaveProperty('timestamp');
      expect(errorLog).toHaveProperty('level');
      expect(errorLog).toHaveProperty('context');
      expect(errorLog).toHaveProperty('message');
    });
  });
});
