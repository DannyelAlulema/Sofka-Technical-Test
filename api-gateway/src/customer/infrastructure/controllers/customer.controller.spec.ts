import { Test, TestingModule } from '@nestjs/testing';
import { CustomerController } from './customer.controller';
import { CustomerUseCases } from '../../application/customer.use-cases';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';
import { CustomerResponse } from '../dto/customer-response.dto';

describe('CustomerController', () => {
  let controller: CustomerController;
  let useCases: CustomerUseCases;

  const mockCustomerResponse: CustomerResponse = {
    clienteId: 1,
    nombre: 'John Doe',
    genero: 'M',
    edad: 30,
    identificacion: '123456789',
    direccion: '123 Main St',
    telefono: '555-1234',
    estado: true,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CustomerController],
      providers: [
        {
          provide: CustomerUseCases,
          useValue: {
            createCustomer: jest.fn(),
            getAllCustomers: jest.fn(),
            getCustomerById: jest.fn(),
            updateCustomer: jest.fn(),
            deleteCustomer: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<CustomerController>(CustomerController);
    useCases = module.get<CustomerUseCases>(CustomerUseCases);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createCustomer', () => {
    it('should create a customer', async () => {
      const createDto: CreateCustomerDto = {
        nombre: 'John Doe',
        genero: 'M',
        edad: 30,
        identificacion: '123456789',
        direccion: '123 Main St',
        telefono: '555-1234',
        contrasena: 'password123',
        estado: true,
      };

      jest
        .spyOn(useCases, 'createCustomer')
        .mockResolvedValue(mockCustomerResponse);

      const result = await controller.createCustomer(createDto);

      expect(result).toEqual(mockCustomerResponse);
      expect(useCases.createCustomer).toHaveBeenCalledWith(createDto);
    });
  });

  describe('getAllCustomers', () => {
    it('should return all customers', async () => {
      const customers = [mockCustomerResponse];
      jest.spyOn(useCases, 'getAllCustomers').mockResolvedValue(customers);

      const result = await controller.getAllCustomers();

      expect(result).toEqual(customers);
      expect(useCases.getAllCustomers).toHaveBeenCalled();
    });
  });

  describe('getCustomerById', () => {
    it('should return a customer by id', async () => {
      jest
        .spyOn(useCases, 'getCustomerById')
        .mockResolvedValue(mockCustomerResponse);

      const result = await controller.getCustomerById(1);

      expect(result).toEqual(mockCustomerResponse);
      expect(useCases.getCustomerById).toHaveBeenCalledWith(1);
    });
  });

  describe('updateCustomer', () => {
    it('should update a customer', async () => {
      const updateDto: UpdateCustomerDto = {
        nombre: 'Jane Doe',
        edad: 31,
      };

      const updatedCustomer = { ...mockCustomerResponse, ...updateDto };
      jest.spyOn(useCases, 'updateCustomer').mockResolvedValue(updatedCustomer);

      const result = await controller.updateCustomer(1, updateDto);

      expect(result).toEqual(updatedCustomer);
      expect(useCases.updateCustomer).toHaveBeenCalledWith(1, updateDto);
    });
  });

  describe('deleteCustomer', () => {
    it('should delete a customer', async () => {
      jest.spyOn(useCases, 'deleteCustomer').mockResolvedValue(undefined);

      await controller.deleteCustomer(1);

      expect(useCases.deleteCustomer).toHaveBeenCalledWith(1);
    });
  });
});
