import { Test, TestingModule } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import * as fc from 'fast-check';
import { of } from 'rxjs';
import { HttpCustomerServiceAdapter } from './http-customer-service.adapter';
import { ICircuitBreakerPort } from '../../../shared/circuit-breaker/domain/ports/circuit-breaker.port';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';

describe('HttpCustomerServiceAdapter - Property Tests', () => {
  let adapter: HttpCustomerServiceAdapter;
  let httpService: HttpService;
  let circuitBreaker: ICircuitBreakerPort;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HttpCustomerServiceAdapter,
        {
          provide: HttpService,
          useValue: {
            post: jest.fn(),
            get: jest.fn(),
            put: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue('http://localhost:8081'),
          },
        },
        {
          provide: 'ICircuitBreakerPort',
          useValue: {
            execute: jest.fn(),
          },
        },
      ],
    }).compile();

    adapter = module.get<HttpCustomerServiceAdapter>(
      HttpCustomerServiceAdapter,
    );
    httpService = module.get<HttpService>(HttpService);
    circuitBreaker = module.get<ICircuitBreakerPort>('ICircuitBreakerPort');
  });

  describe('Property 1: Customer endpoint routing', () => {
    it('should always route /api/customers to /clientes for all operations', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            nombre: fc.string({ minLength: 1, maxLength: 100 }),
            genero: fc.constantFrom('M', 'F'),
            edad: fc.integer({ min: 18, max: 120 }),
            identificacion: fc.string({ minLength: 1, maxLength: 50 }),
            direccion: fc.string({ minLength: 1, maxLength: 200 }),
            telefono: fc.string({ minLength: 1, maxLength: 20 }),
            contrasena: fc.string({ minLength: 1, maxLength: 100 }),
            estado: fc.boolean(),
          }),
          async (customerData) => {
            jest.clearAllMocks();

            const mockResponse = { data: { ...customerData, clienteId: 1 } };
            (circuitBreaker.execute as jest.Mock).mockImplementation(
              async (serviceName, fn) => fn(),
            );
            (httpService.post as jest.Mock).mockReturnValue(of(mockResponse));

            await adapter.createCustomer(customerData as CreateCustomerDto);

            expect(circuitBreaker.execute).toHaveBeenCalledWith(
              'customer-service',
              expect.any(Function),
            );

            expect(httpService.post).toHaveBeenCalledWith(
              'http://localhost:8081/clientes',
              customerData,
            );
          },
        ),
        { numRuns: 100 },
      );
    });

    it('should route GET /api/customers to GET /clientes', async () => {
      await fc.assert(
        fc.asyncProperty(fc.constant(null), async () => {
          // Clear mocks before each iteration
          jest.clearAllMocks();

          const mockResponse = { data: [] };
          (circuitBreaker.execute as jest.Mock).mockImplementation(
            async (serviceName, fn) => fn(),
          );
          (httpService.get as jest.Mock).mockReturnValue(of(mockResponse));

          await adapter.getAllCustomers();

          expect(circuitBreaker.execute).toHaveBeenCalledWith(
            'customer-service',
            expect.any(Function),
          );
          expect(httpService.get).toHaveBeenCalledWith(
            'http://localhost:8081/clientes',
          );
        }),
        { numRuns: 100 },
      );
    });
  });

  describe('Property 13: Parameterized customer endpoints', () => {
    it('should correctly handle customer IDs for GET, PUT, DELETE operations', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 1, max: 1000000 }),
          fc.record({
            nombre: fc.string({ minLength: 1, maxLength: 100 }),
            genero: fc.constantFrom('M', 'F'),
            edad: fc.integer({ min: 18, max: 120 }),
          }),
          async (customerId, updateData) => {
            jest.clearAllMocks();

            const mockResponse = {
              data: { clienteId: customerId, ...updateData },
            };
            (circuitBreaker.execute as jest.Mock).mockImplementation(
              async (serviceName, fn) => fn(),
            );

            (httpService.get as jest.Mock).mockReturnValue(of(mockResponse));
            await adapter.getCustomerById(customerId);
            expect(httpService.get).toHaveBeenCalledWith(
              `http://localhost:8081/clientes/${customerId}`,
            );

            (httpService.put as jest.Mock).mockReturnValue(of(mockResponse));
            await adapter.updateCustomer(
              customerId,
              updateData as UpdateCustomerDto,
            );
            expect(httpService.put).toHaveBeenCalledWith(
              `http://localhost:8081/clientes/${customerId}`,
              updateData,
            );

            (httpService.delete as jest.Mock).mockReturnValue(of(mockResponse));
            await adapter.deleteCustomer(customerId);
            expect(httpService.delete).toHaveBeenCalledWith(
              `http://localhost:8081/clientes/${customerId}`,
            );

            expect(circuitBreaker.execute).toHaveBeenCalledTimes(3);
          },
        ),
        { numRuns: 100 },
      );
    });
  });
});
