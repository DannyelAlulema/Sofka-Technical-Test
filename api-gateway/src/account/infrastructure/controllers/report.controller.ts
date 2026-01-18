import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { AccountUseCases } from '../../application/account.use-cases';
import { AccountStatementDto } from '../dto/account-statement.dto';

@ApiTags('reports')
@Controller('api/reportes')
export class ReportController {
  constructor(private readonly accountUseCases: AccountUseCases) { }

  @Get()
  @ApiOperation({ summary: 'Get account statement for a client' })
  @ApiQuery({
    name: 'clienteId',
    type: 'string',
    description: 'Client ID',
    required: true,
  })
  @ApiQuery({
    name: 'fechaInicio',
    type: 'string',
    description: 'Start date (YYYY-MM-DD)',
    required: true,
  })
  @ApiQuery({
    name: 'fechaFin',
    type: 'string',
    description: 'End date (YYYY-MM-DD)',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Account statement',
    type: [AccountStatementDto],
  })
  @ApiResponse({ status: 400, description: 'Invalid query parameters' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  async getAccountStatement(
    @Query('clienteId') clienteId: string,
    @Query('fechaInicio') fechaInicio: string,
    @Query('fechaFin') fechaFin: string,
  ): Promise<AccountStatementDto[]> {
    return this.accountUseCases.getAccountStatement(
      clienteId,
      fechaInicio,
      fechaFin,
    );
  }
}
