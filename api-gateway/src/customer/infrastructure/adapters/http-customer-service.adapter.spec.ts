import { Test, TestingModule } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { of, throwError } from 'rxjs';
import { HttpCustomerServiceAdapter } from './http-customer-service.adapter';
import { ICircuitBreakerPort } from '../../../shared/circuit-breaker/domain/ports/circuit-breaker.port';
import { CircuitState } from '../../../shared/circuit-breaker/domain/models/circuit-state.enum';

describe('HttpCustomerServiceAdapter', () => {
  let adapter: HttpCustomerServiceAdapter;
  let httpService: jest.Mocked<HttpService>;
  let circuitBreaker: jest.Mocked<ICircuitBreakerPort>;

  beforeEach(async () => {
    const mockHttpService = {
      post: jest.fn(),
      get: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    };

    const mockCircuitBreaker: jest.Mocked<ICircuitBreakerPort> = {
      execute: jest.fn((key, operation) => operation()),
      getState: jest.fn().mockReturnValue(CircuitState.CLOSED),
      reset: jest.fn(),
    };

    const mockConfigService = {
      get: jest.fn((key: string) => {
        if (key === 'CUSTOMER_SERVICE_URL') {
          return 'http://localhost:8081';
        }
        return undefined;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HttpCustomerServiceAdapter,
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
        {
          provide: 'ICircuitBreakerPort',
          useValue: mockCircuitBreaker,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    adapter = module.get<HttpCustomerServiceAdapter>(
      HttpCustomerServiceAdapter,
    );
    httpService = module.get(HttpService);
    circuitBreaker = module.get('ICircuitBreakerPort');
  });

  it('should be defined', () => {
    expect(adapter).toBeDefined();
  });

  describe('createCustomer', () => {
    it('should create customer via HTTP POST', async () => {
      const createDto = {
        nombre: 'Jose Lema',
        genero: 'MASCULINO',
        edad: 35,
        identificacion: '1234567890',
        direccion: 'Otavalo sn y principal',
        telefono: '098254785',
        contrasena: '1234',
        estado: true,
      };

      const expectedResponse = {
        clienteId: 'CLI001',
        ...createDto,
      };

      httpService.post.mockReturnValue(
        of({ data: expectedResponse } as any),
      );

      const result = await adapter.createCustomer(createDto);

      expect(result).toEqual(expectedResponse);
      expect(httpService.post).toHaveBeenCalledWith(
        'http://localhost:8081/clientes',
        createDto,
      );
      expect(circuitBreaker.execute).toHaveBeenCalledWith(
        'customer-service',
        expect.any(Function),
      );
    });

    it('should use circuit breaker for requests', async () => {
      const createDto = {
        nombre: 'Jose Lema',
        genero: 'MASCULINO',
        edad: 35,
        identificacion: '1234567890',
        direccion: 'Otavalo sn y principal',
        telefono: '098254785',
        contrasena: '1234',
        estado: true,
      };

      httpService.post.mockReturnValue(
        of({ data: { clienteId: 'CLI001' } } as any),
      );

      await adapter.createCustomer(createDto);

      expect(circuitBreaker.execute).toHaveBeenCalledWith(
        'customer-service',
        expect.any(Function),
      );
    });
  });

  describe('getAllCustomers', () => {
    it('should fetch all customers via HTTP GET', async () => {
      const expectedResponse = [
        {
          clienteId: 'CLI001',
          nombre: 'Jose Lema',
          genero: 'MASCULINO',
          edad: 35,
          identificacion: '1234567890',
          direccion: 'Otavalo sn y principal',
          telefono: '098254785',
          estado: true,
        },
      ];

      httpService.get.mockReturnValue(of({ data: expectedResponse } as any));

      const result = await adapter.getAllCustomers();

      expect(result).toEqual(expectedResponse);
      expect(httpService.get).toHaveBeenCalledWith(
        'http://localhost:8081/clientes',
      );
    });
  });

  describe('getCustomerById', () => {
    it('should fetch customer by id via HTTP GET', async () => {
      const expectedResponse = {
        clienteId: 'CLI001',
        nombre: 'Jose Lema',
        genero: 'MASCULINO',
        edad: 35,
        identificacion: '1234567890',
        direccion: 'Otavalo sn y principal',
        telefono: '098254785',
        estado: true,
      };

      httpService.get.mockReturnValue(of({ data: expectedResponse } as any));

      const result = await adapter.getCustomerById(1);

      expect(result).toEqual(expectedResponse);
      expect(httpService.get).toHaveBeenCalledWith(
        'http://localhost:8081/clientes/1',
      );
    });
  });

  describe('updateCustomer', () => {
    it('should update customer via HTTP PUT', async () => {
      const updateDto = {
        nombre: 'Jose Lema Actualizado',
        edad: 36,
      };

      const expectedResponse = {
        clienteId: 'CLI001',
        nombre: 'Jose Lema Actualizado',
        genero: 'MASCULINO',
        edad: 36,
        identificacion: '1234567890',
        direccion: 'Otavalo sn y principal',
        telefono: '098254785',
        estado: true,
      };

      httpService.put.mockReturnValue(of({ data: expectedResponse } as any));

      const result = await adapter.updateCustomer(1, updateDto);

      expect(result).toEqual(expectedResponse);
      expect(httpService.put).toHaveBeenCalledWith(
        'http://localhost:8081/clientes/1',
        updateDto,
      );
    });
  });

  describe('deleteCustomer', () => {
    it('should delete customer via HTTP DELETE', async () => {
      httpService.delete.mockReturnValue(of({ data: null } as any));

      await adapter.deleteCustomer(1);

      expect(httpService.delete).toHaveBeenCalledWith(
        'http://localhost:8081/clientes/1',
      );
    });
  });

  describe('error handling', () => {
    it('should propagate errors from HTTP service', async () => {
      const error = new Error('Network error');
      httpService.get.mockReturnValue(throwError(() => error));

      await expect(adapter.getAllCustomers()).rejects.toThrow('Network error');
    });
  });
});
