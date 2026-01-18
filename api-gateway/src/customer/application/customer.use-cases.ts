import { Injectable, Inject } from '@nestjs/common';
import type { ICustomerServicePort } from '../domain/ports/customer-service.port';
import type { ILoggerPort } from '../../shared/logging/domain/ports/logger.port';
import { CreateCustomerDto } from '../infrastructure/dto/create-customer.dto';
import { UpdateCustomerDto } from '../infrastructure/dto/update-customer.dto';
import { CustomerResponse } from '../infrastructure/dto/customer-response.dto';

@Injectable()
export class CustomerUseCases {
  constructor(
    @Inject('ICustomerServicePort')
    private readonly customerService: ICustomerServicePort,
    @Inject('ILoggerPort')
    private readonly logger: ILoggerPort,
  ) {}

  async createCustomer(data: CreateCustomerDto): Promise<CustomerResponse> {
    this.logger.log('Creating customer', 'CustomerUseCases');
    try {
      const result = await this.customerService.createCustomer(data);
      this.logger.log(
        `Customer created successfully: ${result.clienteId}`,
        'CustomerUseCases',
      );
      return result;
    } catch (error) {
      this.logger.error(
        `Error creating customer: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined,
        'CustomerUseCases',
      );
      throw error;
    }
  }

  async getAllCustomers(): Promise<CustomerResponse[]> {
    this.logger.log('Fetching all customers', 'CustomerUseCases');
    try {
      const result = await this.customerService.getAllCustomers();
      this.logger.log(
        `Retrieved ${result.length} customers`,
        'CustomerUseCases',
      );
      return result;
    } catch (error) {
      this.logger.error(
        `Error fetching customers: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined,
        'CustomerUseCases',
      );
      throw error;
    }
  }

  async getCustomerById(id: number): Promise<CustomerResponse> {
    this.logger.log(`Fetching customer ${id}`, 'CustomerUseCases');
    try {
      const result = await this.customerService.getCustomerById(id);
      this.logger.log(
        `Customer ${id} retrieved successfully`,
        'CustomerUseCases',
      );
      return result;
    } catch (error) {
      this.logger.error(
        `Error fetching customer ${id}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined,
        'CustomerUseCases',
      );
      throw error;
    }
  }

  async updateCustomer(
    id: number,
    data: UpdateCustomerDto,
  ): Promise<CustomerResponse> {
    this.logger.log(`Updating customer ${id}`, 'CustomerUseCases');
    try {
      const result = await this.customerService.updateCustomer(id, data);
      this.logger.log(
        `Customer ${id} updated successfully`,
        'CustomerUseCases',
      );
      return result;
    } catch (error) {
      this.logger.error(
        `Error updating customer ${id}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined,
        'CustomerUseCases',
      );
      throw error;
    }
  }

  async deleteCustomer(id: number): Promise<void> {
    this.logger.log(`Deleting customer ${id}`, 'CustomerUseCases');
    try {
      await this.customerService.deleteCustomer(id);
      this.logger.log(
        `Customer ${id} deleted successfully`,
        'CustomerUseCases',
      );
    } catch (error) {
      this.logger.error(
        `Error deleting customer ${id}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined,
        'CustomerUseCases',
      );
      throw error;
    }
  }
}
