import { Test, TestingModule } from '@nestjs/testing';
import { AccountController } from './account.controller';
import { AccountUseCases } from '../../application/account.use-cases';
import type { CreateAccountDto } from '../dto/create-account.dto';
import type { UpdateAccountDto } from '../dto/update-account.dto';

describe('AccountController', () => {
  let controller: AccountController;
  let useCases: jest.Mocked<AccountUseCases>;

  beforeEach(async () => {
    const mockUseCases = {
      createAccount: jest.fn(),
      getAllAccounts: jest.fn(),
      getAccountById: jest.fn(),
      updateAccount: jest.fn(),
      deleteAccount: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AccountController],
      providers: [{ provide: AccountUseCases, useValue: mockUseCases }],
    }).compile();

    controller = module.get<AccountController>(AccountController);
    useCases = module.get(AccountUseCases);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createAccount', () => {
    it('should create an account', async () => {
      const createDto: CreateAccountDto = {
        numeroCuenta: '123456',
        tipoCuenta: 'AHORROS',
        saldoInicial: 1000,
        estado: true,
        clienteId: 1,
      };

      const mockResult = { id: 1, ...createDto };
      useCases.createAccount.mockResolvedValue(mockResult);

      const result = await controller.createAccount(createDto);

      expect(useCases.createAccount).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(mockResult);
    });
  });

  describe('getAllAccounts', () => {
    it('should return all accounts', async () => {
      const mockResult = [{ id: 1, numeroCuenta: '123456' }];
      useCases.getAllAccounts.mockResolvedValue(mockResult);

      const result = await controller.getAllAccounts();

      expect(useCases.getAllAccounts).toHaveBeenCalled();
      expect(result).toEqual(mockResult);
    });
  });

  describe('getAccountById', () => {
    it('should return an account by id', async () => {
      const mockResult = { id: 1, numeroCuenta: '123456' };
      useCases.getAccountById.mockResolvedValue(mockResult);

      const result = await controller.getAccountById(1);

      expect(useCases.getAccountById).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockResult);
    });
  });

  describe('updateAccount', () => {
    it('should update an account', async () => {
      const updateDto: UpdateAccountDto = {
        saldoInicial: 2000,
        estado: false,
      };

      const mockResult = { id: 1, ...updateDto };
      useCases.updateAccount.mockResolvedValue(mockResult);

      const result = await controller.updateAccount(1, updateDto);

      expect(useCases.updateAccount).toHaveBeenCalledWith(1, updateDto);
      expect(result).toEqual(mockResult);
    });
  });

  describe('deleteAccount', () => {
    it('should delete an account', async () => {
      useCases.deleteAccount.mockResolvedValue(undefined);

      await controller.deleteAccount(1);

      expect(useCases.deleteAccount).toHaveBeenCalledWith(1);
    });
  });
});
