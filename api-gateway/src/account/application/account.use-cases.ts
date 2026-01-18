import { Injectable, Inject } from '@nestjs/common';
import type { IAccountServicePort } from '../domain/ports/account-service.port';
import type { ILoggerPort } from '../../shared/logging/domain/ports/logger.port';
import { CreateAccountDto } from '../infrastructure/dto/create-account.dto';
import { UpdateAccountDto } from '../infrastructure/dto/update-account.dto';
import { AccountResponse } from '../infrastructure/dto/account-response.dto';
import { CreateMovementDto } from '../infrastructure/dto/create-movement.dto';
import { MovementResponse } from '../infrastructure/dto/movement-response.dto';
import { AccountStatementDto } from '../infrastructure/dto/account-statement.dto';

@Injectable()
export class AccountUseCases {
  constructor(
    @Inject('IAccountServicePort')
    private readonly accountService: IAccountServicePort,
    @Inject('ILoggerPort')
    private readonly logger: ILoggerPort,
  ) { }

  async createAccount(data: CreateAccountDto): Promise<AccountResponse> {
    this.logger.log('Creating account', 'AccountUseCases');
    try {
      const result = await this.accountService.createAccount(data);
      this.logger.log(
        `Account created successfully: ${result.cuentaId}`,
        'AccountUseCases',
      );
      return result;
    } catch (error) {
      this.logger.error(
        'Failed to create account',
        (error as Error).stack || '',
        'AccountUseCases',
      );
      throw error;
    }
  }

  async getAllAccounts(): Promise<AccountResponse[]> {
    this.logger.log('Fetching all accounts', 'AccountUseCases');
    try {
      const result = await this.accountService.getAllAccounts();
      this.logger.log(
        `Fetched ${result.length} accounts`,
        'AccountUseCases',
      );
      return result;
    } catch (error) {
      this.logger.error(
        'Failed to fetch accounts',
        (error as Error).stack || '',
        'AccountUseCases',
      );
      throw error;
    }
  }

  async getAccountById(id: number): Promise<AccountResponse> {
    this.logger.log(`Fetching account by id: ${id}`, 'AccountUseCases');
    try {
      const result = await this.accountService.getAccountById(id);
      this.logger.log(`Account fetched successfully: ${id}`, 'AccountUseCases');
      return result;
    } catch (error) {
      this.logger.error(
        `Failed to fetch account: ${id}`,
        (error as Error).stack || '',
        'AccountUseCases',
      );
      throw error;
    }
  }

  async updateAccount(
    id: number,
    data: UpdateAccountDto,
  ): Promise<AccountResponse> {
    this.logger.log(`Updating account: ${id}`, 'AccountUseCases');
    try {
      const result = await this.accountService.updateAccount(id, data);
      this.logger.log(`Account updated successfully: ${id}`, 'AccountUseCases');
      return result;
    } catch (error) {
      this.logger.error(
        `Failed to update account: ${id}`,
        (error as Error).stack || '',
        'AccountUseCases',
      );
      throw error;
    }
  }

  async deleteAccount(id: number): Promise<void> {
    this.logger.log(`Deleting account: ${id}`, 'AccountUseCases');
    try {
      await this.accountService.deleteAccount(id);
      this.logger.log(`Account deleted successfully: ${id}`, 'AccountUseCases');
    } catch (error) {
      this.logger.error(
        `Failed to delete account: ${id}`,
        (error as Error).stack || '',
        'AccountUseCases',
      );
      throw error;
    }
  }

  async createMovement(data: CreateMovementDto): Promise<MovementResponse> {
    this.logger.log('Creating movement', 'AccountUseCases');
    try {
      const result = await this.accountService.createMovement(data);
      this.logger.log(
        `Movement created successfully: ${result.movimientoId}`,
        'AccountUseCases',
      );
      return result;
    } catch (error) {
      this.logger.error(
        'Failed to create movement',
        (error as Error).stack || '',
        'AccountUseCases',
      );
      throw error;
    }
  }

  async getAllMovements(): Promise<MovementResponse[]> {
    this.logger.log('Fetching all movements', 'AccountUseCases');
    try {
      const result = await this.accountService.getAllMovements();
      this.logger.log(
        `Fetched ${result.length} movements`,
        'AccountUseCases',
      );
      return result;
    } catch (error) {
      this.logger.error(
        'Failed to fetch movements',
        (error as Error).stack || '',
        'AccountUseCases',
      );
      throw error;
    }
  }

  async getMovementById(id: number): Promise<MovementResponse> {
    this.logger.log(`Fetching movement by id: ${id}`, 'AccountUseCases');
    try {
      const result = await this.accountService.getMovementById(id);
      this.logger.log(
        `Movement fetched successfully: ${id}`,
        'AccountUseCases',
      );
      return result;
    } catch (error) {
      this.logger.error(
        `Failed to fetch movement: ${id}`,
        (error as Error).stack || '',
        'AccountUseCases',
      );
      throw error;
    }
  }

  async deleteMovement(id: number): Promise<void> {
    this.logger.log(`Deleting movement: ${id}`, 'AccountUseCases');
    try {
      await this.accountService.deleteMovement(id);
      this.logger.log(
        `Movement deleted successfully: ${id}`,
        'AccountUseCases',
      );
    } catch (error) {
      this.logger.error(
        `Failed to delete movement: ${id}`,
        (error as Error).stack || '',
        'AccountUseCases',
      );
      throw error;
    }
  }

  async getMovementsByAccountId(accountId: number): Promise<MovementResponse[]> {
    this.logger.log(
      `Fetching movements for account: ${accountId}`,
      'AccountUseCases',
    );
    try {
      const result = await this.accountService.getMovementsByAccountId(accountId);
      this.logger.log(
        `Fetched ${result.length} movements for account: ${accountId}`,
        'AccountUseCases',
      );
      return result;
    } catch (error) {
      this.logger.error(
        `Failed to fetch movements for account: ${accountId}`,
        (error as Error).stack || '',
        'AccountUseCases',
      );
      throw error;
    }
  }

  async getAccountStatement(
    clientId: string,
    startDate: string,
    endDate: string,
  ): Promise<AccountStatementDto[]> {
    this.logger.log(
      `Fetching account statement for client: ${clientId}`,
      'AccountUseCases',
    );
    try {
      const result = await this.accountService.getAccountStatement(
        clientId,
        startDate,
        endDate,
      );
      this.logger.log(
        `Account statement fetched successfully for client: ${clientId}`,
        'AccountUseCases',
      );
      return result;
    } catch (error) {
      this.logger.error(
        `Failed to fetch account statement for client: ${clientId}`,
        (error as Error).stack || '',
        'AccountUseCases',
      );
      throw error;
    }
  }
}
