import { Test, TestingModule } from '@nestjs/testing';
import { CustomerUseCases } from './customer.use-cases';
import { ICustomerServicePort } from '../domain/ports/customer-service.port';
import { ILoggerPort } from '../../shared/logging/domain/ports/logger.port';
import { CreateCustomerDto } from '../infrastructure/dto/create-customer.dto';
import { UpdateCustomerDto } from '../infrastructure/dto/update-customer.dto';
import { CustomerResponse } from '../infrastructure/dto/customer-response.dto';

describe('CustomerUseCases', () => {
  let useCases: CustomerUseCases;
  let customerService: jest.Mocked<ICustomerServicePort>;
  let logger: jest.Mocked<ILoggerPort>;

  beforeEach(async () => {
    const mockCustomerService: jest.Mocked<ICustomerServicePort> = {
      createCustomer: jest.fn(),
      getAllCustomers: jest.fn(),
      getCustomerById: jest.fn(),
      updateCustomer: jest.fn(),
      deleteCustomer: jest.fn(),
    };

    const mockLogger: jest.Mocked<ILoggerPort> = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomerUseCases,
        {
          provide: 'ICustomerServicePort',
          useValue: mockCustomerService,
        },
        {
          provide: 'ILoggerPort',
          useValue: mockLogger,
        },
      ],
    }).compile();

    useCases = module.get<CustomerUseCases>(CustomerUseCases);
    customerService = module.get('ICustomerServicePort');
    logger = module.get('ILoggerPort');
  });

  it('should be defined', () => {
    expect(useCases).toBeDefined();
  });

  describe('createCustomer', () => {
    it('should create a customer and log success', async () => {
      const createDto: CreateCustomerDto = {
        nombre: 'Jose Lema',
        genero: 'MASCULINO',
        edad: 35,
        identificacion: '1234567890',
        direccion: 'Otavalo sn y principal',
        telefono: '098254785',
        contrasena: '1234',
        estado: true,
      };

      const expectedResponse: CustomerResponse = {
        clienteId: 'CLI001',
        nombre: 'Jose Lema',
        genero: 'MASCULINO',
        edad: 35,
        identificacion: '1234567890',
        direccion: 'Otavalo sn y principal',
        telefono: '098254785',
        estado: true,
      };

      customerService.createCustomer.mockResolvedValue(expectedResponse);

      const result = await useCases.createCustomer(createDto);

      expect(result).toEqual(expectedResponse);
      expect(customerService.createCustomer).toHaveBeenCalledWith(createDto);
      expect(logger.log).toHaveBeenCalledWith(
        'Creating customer',
        'CustomerUseCases',
      );
      expect(logger.log).toHaveBeenCalledWith(
        'Customer created successfully: CLI001',
        'CustomerUseCases',
      );
    });

    it('should log error and rethrow when creation fails', async () => {
      const createDto: CreateCustomerDto = {
        nombre: 'Jose Lema',
        genero: 'MASCULINO',
        edad: 35,
        identificacion: '1234567890',
        direccion: 'Otavalo sn y principal',
        telefono: '098254785',
        contrasena: '1234',
        estado: true,
      };

      const error = new Error('Service error');
      customerService.createCustomer.mockRejectedValue(error);

      await expect(useCases.createCustomer(createDto)).rejects.toThrow(
        'Service error',
      );
      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('getAllCustomers', () => {
    it('should fetch all customers and log success', async () => {
      const expectedResponse: CustomerResponse[] = [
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

      customerService.getAllCustomers.mockResolvedValue(expectedResponse);

      const result = await useCases.getAllCustomers();

      expect(result).toEqual(expectedResponse);
      expect(customerService.getAllCustomers).toHaveBeenCalled();
      expect(logger.log).toHaveBeenCalledWith(
        'Fetching all customers',
        'CustomerUseCases',
      );
      expect(logger.log).toHaveBeenCalledWith(
        'Retrieved 1 customers',
        'CustomerUseCases',
      );
    });

    it('should log error and rethrow when fetch fails', async () => {
      const error = new Error('Service error');
      customerService.getAllCustomers.mockRejectedValue(error);

      await expect(useCases.getAllCustomers()).rejects.toThrow('Service error');
      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('getCustomerById', () => {
    it('should fetch customer by id and log success', async () => {
      const expectedResponse: CustomerResponse = {
        clienteId: 'CLI001',
        nombre: 'Jose Lema',
        genero: 'MASCULINO',
        edad: 35,
        identificacion: '1234567890',
        direccion: 'Otavalo sn y principal',
        telefono: '098254785',
        estado: true,
      };

      customerService.getCustomerById.mockResolvedValue(expectedResponse);

      const result = await useCases.getCustomerById(1);

      expect(result).toEqual(expectedResponse);
      expect(customerService.getCustomerById).toHaveBeenCalledWith(1);
      expect(logger.log).toHaveBeenCalledWith(
        'Fetching customer 1',
        'CustomerUseCases',
      );
    });

    it('should log error and rethrow when fetch fails', async () => {
      const error = new Error('Customer not found');
      customerService.getCustomerById.mockRejectedValue(error);

      await expect(useCases.getCustomerById(1)).rejects.toThrow(
        'Customer not found',
      );
      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('updateCustomer', () => {
    it('should update customer and log success', async () => {
      const updateDto: UpdateCustomerDto = {
        nombre: 'Jose Lema Actualizado',
        edad: 36,
      };

      const expectedResponse: CustomerResponse = {
        clienteId: 'CLI001',
        nombre: 'Jose Lema Actualizado',
        genero: 'MASCULINO',
        edad: 36,
        identificacion: '1234567890',
        direccion: 'Otavalo sn y principal',
        telefono: '098254785',
        estado: true,
      };

      customerService.updateCustomer.mockResolvedValue(expectedResponse);

      const result = await useCases.updateCustomer(1, updateDto);

      expect(result).toEqual(expectedResponse);
      expect(customerService.updateCustomer).toHaveBeenCalledWith(1, updateDto);
      expect(logger.log).toHaveBeenCalledWith(
        'Updating customer 1',
        'CustomerUseCases',
      );
    });

    it('should log error and rethrow when update fails', async () => {
      const updateDto: UpdateCustomerDto = { nombre: 'Updated' };
      const error = new Error('Update failed');
      customerService.updateCustomer.mockRejectedValue(error);

      await expect(useCases.updateCustomer(1, updateDto)).rejects.toThrow(
        'Update failed',
      );
      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('deleteCustomer', () => {
    it('should delete customer and log success', async () => {
      customerService.deleteCustomer.mockResolvedValue(undefined);

      await useCases.deleteCustomer(1);

      expect(customerService.deleteCustomer).toHaveBeenCalledWith(1);
      expect(logger.log).toHaveBeenCalledWith(
        'Deleting customer 1',
        'CustomerUseCases',
      );
      expect(logger.log).toHaveBeenCalledWith(
        'Customer 1 deleted successfully',
        'CustomerUseCases',
      );
    });

    it('should log error and rethrow when delete fails', async () => {
      const error = new Error('Delete failed');
      customerService.deleteCustomer.mockRejectedValue(error);

      await expect(useCases.deleteCustomer(1)).rejects.toThrow('Delete failed');
      expect(logger.error).toHaveBeenCalled();
    });
  });
});
