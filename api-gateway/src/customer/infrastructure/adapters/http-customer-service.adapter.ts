import { Injectable, Inject } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { ICustomerServicePort } from '../../domain/ports/customer-service.port';
import type { ICircuitBreakerPort } from '../../../shared/circuit-breaker/domain/ports/circuit-breaker.port';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';
import { CustomerResponse } from '../dto/customer-response.dto';

@Injectable()
export class HttpCustomerServiceAdapter implements ICustomerServicePort {
  private readonly baseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    @Inject('ICircuitBreakerPort')
    private readonly circuitBreaker: ICircuitBreakerPort,
    private readonly configService: ConfigService,
  ) {
    this.baseUrl = this.configService.get<string>('CUSTOMER_SERVICE_URL')!;
  }

  async createCustomer(data: CreateCustomerDto): Promise<CustomerResponse> {
    return this.circuitBreaker.execute(
      'customer-service',
      async () => {
        const response = await firstValueFrom(
          this.httpService.post<CustomerResponse>(
            `${this.baseUrl}/clientes`,
            data,
          ),
        );
        return response.data;
      },
    );
  }

  async getAllCustomers(): Promise<CustomerResponse[]> {
    return this.circuitBreaker.execute(
      'customer-service',
      async () => {
        const response = await firstValueFrom(
          this.httpService.get<CustomerResponse[]>(`${this.baseUrl}/clientes`),
        );
        return response.data;
      },
    );
  }

  async getCustomerById(id: number): Promise<CustomerResponse> {
    return this.circuitBreaker.execute(
      'customer-service',
      async () => {
        const response = await firstValueFrom(
          this.httpService.get<CustomerResponse>(
            `${this.baseUrl}/clientes/${id}`,
          ),
        );
        return response.data;
      },
    );
  }

  async updateCustomer(
    id: number,
    data: UpdateCustomerDto,
  ): Promise<CustomerResponse> {
    return this.circuitBreaker.execute(
      'customer-service',
      async () => {
        const response = await firstValueFrom(
          this.httpService.put<CustomerResponse>(
            `${this.baseUrl}/clientes/${id}`,
            data,
          ),
        );
        return response.data;
      },
    );
  }

  async deleteCustomer(id: number): Promise<void> {
    return this.circuitBreaker.execute(
      'customer-service',
      async () => {
        await firstValueFrom(
          this.httpService.delete(`${this.baseUrl}/clientes/${id}`),
        );
      },
    );
  }
}
