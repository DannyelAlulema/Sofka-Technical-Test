import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { AccountUseCases } from '../../application/account.use-cases';
import { CreateAccountDto } from '../dto/create-account.dto';
import { UpdateAccountDto } from '../dto/update-account.dto';
import { AccountResponse } from '../dto/account-response.dto';

@ApiTags('accounts')
@Controller('api/cuentas')
export class AccountController {
  constructor(private readonly accountUseCases: AccountUseCases) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new account' })
  @ApiBody({ type: CreateAccountDto })
  @ApiResponse({
    status: 201,
    description: 'Account created successfully',
    type: AccountResponse,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  async createAccount(
    @Body() createAccountDto: CreateAccountDto,
  ): Promise<AccountResponse> {
    return this.accountUseCases.createAccount(createAccountDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all accounts' })
  @ApiResponse({
    status: 200,
    description: 'List of all accounts',
    type: [AccountResponse],
  })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  async getAllAccounts(): Promise<AccountResponse[]> {
    return this.accountUseCases.getAllAccounts();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get account by ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'Account ID' })
  @ApiResponse({
    status: 200,
    description: 'Account found',
    type: AccountResponse,
  })
  @ApiResponse({ status: 404, description: 'Account not found' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  async getAccountById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<AccountResponse> {
    return this.accountUseCases.getAccountById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update account by ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'Account ID' })
  @ApiBody({ type: UpdateAccountDto })
  @ApiResponse({
    status: 200,
    description: 'Account updated successfully',
    type: AccountResponse,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 404, description: 'Account not found' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  async updateAccount(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAccountDto: UpdateAccountDto,
  ): Promise<AccountResponse> {
    return this.accountUseCases.updateAccount(id, updateAccountDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete account by ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'Account ID' })
  @ApiResponse({ status: 204, description: 'Account deleted successfully' })
  @ApiResponse({ status: 404, description: 'Account not found' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  async deleteAccount(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.accountUseCases.deleteAccount(id);
  }
}
