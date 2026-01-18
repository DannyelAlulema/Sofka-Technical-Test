import { Test, TestingModule } from '@nestjs/testing';
import { AccountUseCases } from './account.use-cases';
import { IAccountServicePort } from '../domain/ports/account-service.port';
import { ILoggerPort } from '../../shared/logging/domain/ports/logger.port';

describe('AccountUseCases', () => {
  let useCases: AccountUseCases;
  let accountService: IAccountServicePort;
  let logger: ILoggerPort;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AccountUseCases,
        {
          provide: 'IAccountServicePort',
          useValue: {
            createAccount: jest.fn(),
            getAllAccounts: jest.fn(),
            getAccountById: jest.fn(),
            updateAccount: jest.fn(),
            deleteAccount: jest.fn(),
            createMovement: jest.fn(),
            getAllMovements: jest.fn(),
            getMovementById: jest.fn(),
            deleteMovement: jest.fn(),
            getAccountStatement: jest.fn(),
          },
        },
        {
          provide: 'ILoggerPort',
          useValue: {
            log: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
          },
        },
      ],
    }).compile();

    useCases = module.get<AccountUseCases>(AccountUseCases);
    accountService = module.get<IAccountServicePort>('IAccountServicePort');
    logger = module.get<ILoggerPort>('ILoggerPort');
  });

  it('should be defined', () => {
    expect(useCases).toBeDefined();
  });

  describe('createAccount', () => {
    it('should create account and log success', async () => {
      const accountData = {
        clienteId: 1,
        tipoCuenta: 'Ahorros',
        saldoInicial: 1000,
        estado: true,
      };
      const mockResponse = { cuentaId: 1, ...accountData, numeroCuenta: '123' };

      jest
        .spyOn(accountService, 'createAccount')
        .mockResolvedValue(mockResponse);

      const result = await useCases.createAccount(accountData);

      expect(result).toEqual(mockResponse);
      expect(logger.log).toHaveBeenCalledWith(
        'Creating account',
        'AccountUseCases',
      );
      expect(logger.log).toHaveBeenCalledWith(
        'Account created successfully: 1',
        'AccountUseCases',
      );
    });

    it('should log error on failure', async () => {
      const error = new Error('Service error');
      jest.spyOn(accountService, 'createAccount').mockRejectedValue(error);

      await expect(useCases.createAccount({} as any)).rejects.toThrow(error);
      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('getAllAccounts', () => {
    it('should fetch all accounts', async () => {
      const mockAccounts = [{ cuentaId: 1 }];
      jest
        .spyOn(accountService, 'getAllAccounts')
        .mockResolvedValue(mockAccounts as any);

      const result = await useCases.getAllAccounts();

      expect(result).toEqual(mockAccounts);
      expect(logger.log).toHaveBeenCalledWith(
        'Fetched 1 accounts',
        'AccountUseCases',
      );
    });
  });

  describe('getAccountById', () => {
    it('should fetch account by id', async () => {
      const mockAccount = { cuentaId: 1 };
      jest
        .spyOn(accountService, 'getAccountById')
        .mockResolvedValue(mockAccount as any);

      const result = await useCases.getAccountById(1);

      expect(result).toEqual(mockAccount);
      expect(logger.log).toHaveBeenCalledWith(
        'Fetching account by id: 1',
        'AccountUseCases',
      );
    });
  });

  describe('updateAccount', () => {
    it('should update account', async () => {
      const updateData = { estado: false };
      const mockAccount = { cuentaId: 1, ...updateData };
      jest
        .spyOn(accountService, 'updateAccount')
        .mockResolvedValue(mockAccount as any);

      const result = await useCases.updateAccount(1, updateData);

      expect(result).toEqual(mockAccount);
      expect(logger.log).toHaveBeenCalledWith(
        'Account updated successfully: 1',
        'AccountUseCases',
      );
    });
  });

  describe('deleteAccount', () => {
    it('should delete account', async () => {
      jest.spyOn(accountService, 'deleteAccount').mockResolvedValue(undefined);

      await useCases.deleteAccount(1);

      expect(logger.log).toHaveBeenCalledWith(
        'Account deleted successfully: 1',
        'AccountUseCases',
      );
    });
  });

  describe('createMovement', () => {
    it('should create movement', async () => {
      const movementData = {
        fecha: new Date(),
        tipoMovimiento: 'Deposito',
        valor: 500,
        cuentaId: 1,
      };
      const mockResponse = { movimientoId: 1, ...movementData, saldo: 1500 };

      jest
        .spyOn(accountService, 'createMovement')
        .mockResolvedValue(mockResponse as any);

      const result = await useCases.createMovement(movementData);

      expect(result).toEqual(mockResponse);
      expect(logger.log).toHaveBeenCalledWith(
        'Movement created successfully: 1',
        'AccountUseCases',
      );
    });
  });

  describe('getAllMovements', () => {
    it('should fetch all movements', async () => {
      const mockMovements = [{ movimientoId: 1 }];
      jest
        .spyOn(accountService, 'getAllMovements')
        .mockResolvedValue(mockMovements as any);

      const result = await useCases.getAllMovements();

      expect(result).toEqual(mockMovements);
      expect(logger.log).toHaveBeenCalledWith(
        'Fetched 1 movements',
        'AccountUseCases',
      );
    });
  });

  describe('getMovementById', () => {
    it('should fetch movement by id', async () => {
      const mockMovement = { movimientoId: 1 };
      jest
        .spyOn(accountService, 'getMovementById')
        .mockResolvedValue(mockMovement as any);

      const result = await useCases.getMovementById(1);

      expect(result).toEqual(mockMovement);
    });
  });

  describe('deleteMovement', () => {
    it('should delete movement', async () => {
      jest.spyOn(accountService, 'deleteMovement').mockResolvedValue(undefined);

      await useCases.deleteMovement(1);

      expect(logger.log).toHaveBeenCalledWith(
        'Movement deleted successfully: 1',
        'AccountUseCases',
      );
    });
  });

  describe('getAccountStatement', () => {
    it('should fetch account statement', async () => {
      const mockStatement = [{ Fecha: '2024-01-15' }];
      jest
        .spyOn(accountService, 'getAccountStatement')
        .mockResolvedValue(mockStatement as any);

      const result = await useCases.getAccountStatement(
        1,
        '2024-01-01',
        '2024-01-31',
      );

      expect(result).toEqual(mockStatement);
      expect(logger.log).toHaveBeenCalledWith(
        'Account statement fetched successfully for client: 1',
        'AccountUseCases',
      );
    });
  });
});
