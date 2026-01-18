import { CreateCustomerDto } from '../../infrastructure/dto/create-customer.dto';
import { UpdateCustomerDto } from '../../infrastructure/dto/update-customer.dto';
import { CustomerResponse } from '../../infrastructure/dto/customer-response.dto';

export interface ICustomerServicePort {
  createCustomer(data: CreateCustomerDto): Promise<CustomerResponse>;
  getAllCustomers(): Promise<CustomerResponse[]>;
  getCustomerById(id: number): Promise<CustomerResponse>;
  updateCustomer(id: number, data: UpdateCustomerDto): Promise<CustomerResponse>;
  deleteCustomer(id: number): Promise<void>;
}
