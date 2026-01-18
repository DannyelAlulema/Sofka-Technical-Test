import { Test, TestingModule } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { of } from 'rxjs';
import { AxiosResponse } from 'axios';
import { HttpAccountServiceAdapter } from './http-account-service.adapter';
import { ICircuitBreakerPort } from '../../../shared/circuit-breaker/domain/ports/circuit-breaker.port';
import type { CreateAccountDto } from '../dto/create-account.dto';
import type { UpdateAccountDto } from '../dto/update-account.dto';
import type { CreateMovementDto } from '../dto/create-movement.dto';

describe('HttpAccountServiceAdapter', () => {
  let adapter: HttpAccountServiceAdapter;
  let httpService: jest.Mocked<HttpService>;
  let circuitBreaker: jest.Mocked<ICircuitBreakerPort>;

  beforeEach(async () => {
    const mockHttpService = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    };

    const mockCircuitBreaker = {
      execute: jest.fn((serviceKey, operation) => operation()),
      getState: jest.fn(),
      reset: jest.fn(),
    };

    const mockConfigService = {
      get: jest.fn().mockReturnValue('http://localhost:8082'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HttpAccountServiceAdapter,
        { provide: HttpService, useValue: mockHttpService },
        { provide: 'ICircuitBreakerPort', useValue: mockCircuitBreaker },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    adapter = module.get<HttpAccountServiceAdapter>(HttpAccountServiceAdapter);
    httpService = module.get(HttpService);
    circuitBreaker = module.get('ICircuitBreakerPort');
  });

  describe('createAccount', () => {
    it('should create an account successfully', async () => {
      const createDto: CreateAccountDto = {
        numeroCuenta: '123456',
        tipoCuenta: 'AHORROS',
        saldoInicial: 1000,
        estado: true,
        clienteId: 1,
      };

      const mockResponse: AxiosResponse = {
        data: { id: 1, ...createDto },
        status: 201,
        statusText: 'Created',
        headers: {},
        config: {} as any,
      };

      httpService.post.mockReturnValue(of(mockResponse));

      const result = await adapter.createAccount(createDto);

      expect(circuitBreaker.execute).toHaveBeenCalledWith(
        'account-service',
        expect.any(Function),
      );
      expect(httpService.post).toHaveBeenCalledWith(
        'http://localhost:8082/cuentas',
        createDto,
      );
      expect(result).toEqual(mockResponse.data);
    });

    it('should propagate errors from circuit breaker', async () => {
      const createDto: CreateAccountDto = {
        numeroCuenta: '123456',
        tipoCuenta: 'AHORROS',
        saldoInicial: 1000,
        estado: true,
        clienteId: 1,
      };

      const error = new Error('Circuit breaker open');
      circuitBreaker.execute.mockRejectedValue(error);

      await expect(adapter.createAccount(createDto)).rejects.toThrow(error);
    });
  });

  describe('getAllAccounts', () => {
    it('should get all accounts successfully', async () => {
      const mockResponse: AxiosResponse = {
        data: [{ id: 1, numeroCuenta: '123456' }],
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      httpService.get.mockReturnValue(of(mockResponse));

      const result = await adapter.getAllAccounts();

      expect(circuitBreaker.execute).toHaveBeenCalledWith(
        'account-service',
        expect.any(Function),
      );
      expect(httpService.get).toHaveBeenCalledWith(
        'http://localhost:8082/cuentas',
      );
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('getAccountById', () => {
    it('should get account by id successfully', async () => {
      const mockResponse: AxiosResponse = {
        data: { id: 1, numeroCuenta: '123456' },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      httpService.get.mockReturnValue(of(mockResponse));

      const result = await adapter.getAccountById(1);

      expect(httpService.get).toHaveBeenCalledWith(
        'http://localhost:8082/cuentas/1',
      );
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('updateAccount', () => {
    it('should update account successfully', async () => {
      const updateDto: UpdateAccountDto = {
        saldoInicial: 2000,
        estado: false,
      };

      const mockResponse: AxiosResponse = {
        data: { id: 1, ...updateDto },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      httpService.put.mockReturnValue(of(mockResponse));

      const result = await adapter.updateAccount(1, updateDto);

      expect(httpService.put).toHaveBeenCalledWith(
        'http://localhost:8082/cuentas/1',
        updateDto,
      );
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('deleteAccount', () => {
    it('should delete account successfully', async () => {
      const mockResponse: AxiosResponse = {
        data: undefined,
        status: 204,
        statusText: 'No Content',
        headers: {},
        config: {} as any,
      };

      httpService.delete.mockReturnValue(of(mockResponse));

      await adapter.deleteAccount(1);

      expect(httpService.delete).toHaveBeenCalledWith(
        'http://localhost:8082/cuentas/1',
      );
    });
  });

  describe('createMovement', () => {
    it('should create movement successfully', async () => {
      const createDto: CreateMovementDto = {
        fecha: new Date('2024-01-01'),
        tipoMovimiento: 'DEPOSITO',
        valor: 500,
        saldo: 1500,
        cuentaId: 1,
      };

      const mockResponse: AxiosResponse = {
        data: { id: 1, ...createDto },
        status: 201,
        statusText: 'Created',
        headers: {},
        config: {} as any,
      };

      httpService.post.mockReturnValue(of(mockResponse));

      const result = await adapter.createMovement(createDto);

      expect(httpService.post).toHaveBeenCalledWith(
        'http://localhost:8082/movimientos',
        createDto,
      );
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('getAllMovements', () => {
    it('should get all movements successfully', async () => {
      const mockResponse: AxiosResponse = {
        data: [{ id: 1, valor: 500 }],
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      httpService.get.mockReturnValue(of(mockResponse));

      const result = await adapter.getAllMovements();

      expect(httpService.get).toHaveBeenCalledWith(
        'http://localhost:8082/movimientos',
      );
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('getMovementById', () => {
    it('should get movement by id successfully', async () => {
      const mockResponse: AxiosResponse = {
        data: { id: 1, valor: 500 },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      httpService.get.mockReturnValue(of(mockResponse));

      const result = await adapter.getMovementById(1);

      expect(httpService.get).toHaveBeenCalledWith(
        'http://localhost:8082/movimientos/1',
      );
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('deleteMovement', () => {
    it('should delete movement successfully', async () => {
      const mockResponse: AxiosResponse = {
        data: undefined,
        status: 204,
        statusText: 'No Content',
        headers: {},
        config: {} as any,
      };

      httpService.delete.mockReturnValue(of(mockResponse));

      await adapter.deleteMovement(1);

      expect(httpService.delete).toHaveBeenCalledWith(
        'http://localhost:8082/movimientos/1',
      );
    });
  });

  describe('getAccountStatement', () => {
    it('should get account statement with query parameters', async () => {
      const mockResponse: AxiosResponse = {
        data: [{ cliente: 'John Doe', movimientos: [] }],
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      httpService.get.mockReturnValue(of(mockResponse));

      const result = await adapter.getAccountStatement(
        1,
        '2024-01-01',
        '2024-01-31',
      );

      expect(httpService.get).toHaveBeenCalledWith(
        'http://localhost:8082/reportes?clienteId=1&fechaInicio=2024-01-01&fechaFin=2024-01-31',
      );
      expect(result).toEqual(mockResponse.data);
    });
  });
});
