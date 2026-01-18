import { CreateAccountDto } from '../../infrastructure/dto/create-account.dto';
import { UpdateAccountDto } from '../../infrastructure/dto/update-account.dto';
import { AccountResponse } from '../../infrastructure/dto/account-response.dto';
import { CreateMovementDto } from '../../infrastructure/dto/create-movement.dto';
import { MovementResponse } from '../../infrastructure/dto/movement-response.dto';
import { AccountStatementDto } from '../../infrastructure/dto/account-statement.dto';

export interface IAccountServicePort {
  createAccount(data: CreateAccountDto): Promise<AccountResponse>;
  getAllAccounts(): Promise<AccountResponse[]>;
  getAccountById(id: number): Promise<AccountResponse>;
  updateAccount(id: number, data: UpdateAccountDto): Promise<AccountResponse>;
  deleteAccount(id: number): Promise<void>;

  createMovement(data: CreateMovementDto): Promise<MovementResponse>;
  getAllMovements(): Promise<MovementResponse[]>;
  getMovementById(id: number): Promise<MovementResponse>;
  deleteMovement(id: number): Promise<void>;
  getMovementsByAccountId(accountId: number): Promise<MovementResponse[]>;

  getAccountStatement(
    clientId: string,
    startDate: string,
    endDate: string,
  ): Promise<AccountStatementDto[]>;
}
