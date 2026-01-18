import { Test, TestingModule } from '@nestjs/testing';
import { MovementController } from './movement.controller';
import { AccountUseCases } from '../../application/account.use-cases';
import type { CreateMovementDto } from '../dto/create-movement.dto';

describe('MovementController', () => {
  let controller: MovementController;
  let useCases: jest.Mocked<AccountUseCases>;

  beforeEach(async () => {
    const mockUseCases = {
      createMovement: jest.fn(),
      getAllMovements: jest.fn(),
      getMovementById: jest.fn(),
      deleteMovement: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [MovementController],
      providers: [{ provide: AccountUseCases, useValue: mockUseCases }],
    }).compile();

    controller = module.get<MovementController>(MovementController);
    useCases = module.get(AccountUseCases);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createMovement', () => {
    it('should create a movement', async () => {
      const createDto: CreateMovementDto = {
        fecha: new Date('2024-01-01'),
        tipoMovimiento: 'DEPOSITO',
        valor: 500,
        saldo: 1500,
        cuentaId: 1,
      };

      const mockResult = { id: 1, ...createDto };
      useCases.createMovement.mockResolvedValue(mockResult);

      const result = await controller.createMovement(createDto);

      expect(useCases.createMovement).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(mockResult);
    });
  });

  describe('getAllMovements', () => {
    it('should return all movements', async () => {
      const mockResult = [{ id: 1, valor: 500 }];
      useCases.getAllMovements.mockResolvedValue(mockResult);

      const result = await controller.getAllMovements();

      expect(useCases.getAllMovements).toHaveBeenCalled();
      expect(result).toEqual(mockResult);
    });
  });

  describe('getMovementById', () => {
    it('should return a movement by id', async () => {
      const mockResult = { id: 1, valor: 500 };
      useCases.getMovementById.mockResolvedValue(mockResult);

      const result = await controller.getMovementById(1);

      expect(useCases.getMovementById).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockResult);
    });
  });

  describe('deleteMovement', () => {
    it('should delete a movement', async () => {
      useCases.deleteMovement.mockResolvedValue(undefined);

      await controller.deleteMovement(1);

      expect(useCases.deleteMovement).toHaveBeenCalledWith(1);
    });
  });
});
