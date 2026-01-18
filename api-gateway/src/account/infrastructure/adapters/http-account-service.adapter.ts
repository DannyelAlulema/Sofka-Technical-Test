import { Injectable, Inject } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { IAccountServicePort } from '../../domain/ports/account-service.port';
import type { ICircuitBreakerPort } from '../../../shared/circuit-breaker/domain/ports/circuit-breaker.port';
import { CreateAccountDto } from '../dto/create-account.dto';
import { UpdateAccountDto } from '../dto/update-account.dto';
import { AccountResponse } from '../dto/account-response.dto';
import { CreateMovementDto } from '../dto/create-movement.dto';
import { MovementResponse } from '../dto/movement-response.dto';
import { AccountStatementDto } from '../dto/account-statement.dto';

@Injectable()
export class HttpAccountServiceAdapter implements IAccountServicePort {
  private readonly baseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    @Inject('ICircuitBreakerPort')
    private readonly circuitBreaker: ICircuitBreakerPort,
    private readonly configService: ConfigService,
  ) {
    this.baseUrl = this.configService.get<string>('ACCOUNT_SERVICE_URL')!;
  }

  async createAccount(data: CreateAccountDto): Promise<AccountResponse> {
    return this.circuitBreaker.execute('account-service', async () => {
      const response = await firstValueFrom(
        this.httpService.post<AccountResponse>(
          `${this.baseUrl}/cuentas`,
          data,
        ),
      );
      return response.data;
    });
  }

  async getAllAccounts(): Promise<AccountResponse[]> {
    return this.circuitBreaker.execute('account-service', async () => {
      const response = await firstValueFrom(
        this.httpService.get<AccountResponse[]>(`${this.baseUrl}/cuentas`),
      );
      return response.data;
    });
  }

  async getAccountById(id: number): Promise<AccountResponse> {
    return this.circuitBreaker.execute('account-service', async () => {
      const response = await firstValueFrom(
        this.httpService.get<AccountResponse>(
          `${this.baseUrl}/cuentas/${id}`,
        ),
      );
      return response.data;
    });
  }

  async updateAccount(
    id: number,
    data: UpdateAccountDto,
  ): Promise<AccountResponse> {
    return this.circuitBreaker.execute('account-service', async () => {
      const response = await firstValueFrom(
        this.httpService.put<AccountResponse>(
          `${this.baseUrl}/cuentas/${id}`,
          data,
        ),
      );
      return response.data;
    });
  }

  async deleteAccount(id: number): Promise<void> {
    return this.circuitBreaker.execute('account-service', async () => {
      await firstValueFrom(
        this.httpService.delete(`${this.baseUrl}/cuentas/${id}`),
      );
    });
  }

  async createMovement(data: CreateMovementDto): Promise<MovementResponse> {
    return this.circuitBreaker.execute('account-service', async () => {
      const response = await firstValueFrom(
        this.httpService.post<MovementResponse>(
          `${this.baseUrl}/movimientos`,
          data,
        ),
      );
      return response.data;
    });
  }

  async getAllMovements(): Promise<MovementResponse[]> {
    return this.circuitBreaker.execute('account-service', async () => {
      const response = await firstValueFrom(
        this.httpService.get<MovementResponse[]>(
          `${this.baseUrl}/movimientos`,
        ),
      );
      return response.data;
    });
  }

  async getMovementById(id: number): Promise<MovementResponse> {
    return this.circuitBreaker.execute('account-service', async () => {
      const response = await firstValueFrom(
        this.httpService.get<MovementResponse>(
          `${this.baseUrl}/movimientos/${id}`,
        ),
      );
      return response.data;
    });
  }

  async deleteMovement(id: number): Promise<void> {
    return this.circuitBreaker.execute('account-service', async () => {
      await firstValueFrom(
        this.httpService.delete(`${this.baseUrl}/movimientos/${id}`),
      );
    });
  }

  async getMovementsByAccountId(accountId: number): Promise<MovementResponse[]> {
    return this.circuitBreaker.execute('account-service', async () => {
      const response = await firstValueFrom(
        this.httpService.get<MovementResponse[]>(
          `${this.baseUrl}/movimientos/cuenta/${accountId}`,
        ),
      );
      return response.data;
    });
  }

  async getAccountStatement(
    clientId: string,
    startDate: string,
    endDate: string,
  ): Promise<AccountStatementDto[]> {
    return this.circuitBreaker.execute('account-service', async () => {
      const response = await firstValueFrom(
        this.httpService.get<AccountStatementDto[]>(
          `${this.baseUrl}/reportes?clienteId=${clientId}&fechaInicio=${startDate}&fechaFin=${endDate}`,
        ),
      );
      return response.data;
    });
  }
}
