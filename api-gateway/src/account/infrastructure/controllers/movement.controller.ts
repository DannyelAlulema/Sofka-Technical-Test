import {
  Controller,
  Get,
  Post,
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
import { CreateMovementDto } from '../dto/create-movement.dto';
import { MovementResponse } from '../dto/movement-response.dto';

@ApiTags('movements')
@Controller('api/movimientos')
export class MovementController {
  constructor(private readonly accountUseCases: AccountUseCases) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new movement' })
  @ApiBody({ type: CreateMovementDto })
  @ApiResponse({
    status: 201,
    description: 'Movement created successfully',
    type: MovementResponse,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  async createMovement(
    @Body() createMovementDto: CreateMovementDto,
  ): Promise<MovementResponse> {
    return this.accountUseCases.createMovement(createMovementDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get movement by ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'Movement ID' })
  @ApiResponse({
    status: 200,
    description: 'Movement found',
    type: MovementResponse,
  })
  @ApiResponse({ status: 404, description: 'Movement not found' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  async getMovementById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<MovementResponse> {
    return this.accountUseCases.getMovementById(id);
  }

  @Get('cuenta/:cuentaId')
  @ApiOperation({ summary: 'Get movements by account ID' })
  @ApiParam({ name: 'cuentaId', type: 'number', description: 'Account ID' })
  @ApiResponse({
    status: 200,
    description: 'List of movements found',
    type: [MovementResponse],
  })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  async getMovementsByAccountId(
    @Param('cuentaId', ParseIntPipe) cuentaId: number,
  ): Promise<MovementResponse[]> {
    return this.accountUseCases.getMovementsByAccountId(cuentaId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete movement by ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'Movement ID' })
  @ApiResponse({ status: 204, description: 'Movement deleted successfully' })
  @ApiResponse({ status: 404, description: 'Movement not found' })
  @ApiResponse({ status: 503, description: 'Service unavailable' })
  async deleteMovement(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.accountUseCases.deleteMovement(id);
  }
}
