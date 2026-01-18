import { Test, TestingModule } from '@nestjs/testing';
import { ReportController } from './report.controller';
import { AccountUseCases } from '../../application/account.use-cases';

describe('ReportController', () => {
  let controller: ReportController;
  let useCases: jest.Mocked<AccountUseCases>;

  beforeEach(async () => {
    const mockUseCases = {
      getAccountStatement: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReportController],
      providers: [{ provide: AccountUseCases, useValue: mockUseCases }],
    }).compile();

    controller = module.get<ReportController>(ReportController);
    useCases = module.get(AccountUseCases);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAccountStatement', () => {
    it('should return account statement with query parameters', async () => {
      const mockResult = [{
        cliente: 'John Doe',
        movimientos: [],
      }];

      useCases.getAccountStatement.mockResolvedValue(mockResult);

      const result = await controller.getAccountStatement(
        1,
        '2024-01-01',
        '2024-01-31',
      );

      expect(useCases.getAccountStatement).toHaveBeenCalledWith(
        1,
        '2024-01-01',
        '2024-01-31',
      );
      expect(result).toEqual(mockResult);
    });
  });
});
