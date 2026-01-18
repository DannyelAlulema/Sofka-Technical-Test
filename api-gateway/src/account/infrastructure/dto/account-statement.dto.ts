import { ApiProperty } from '@nestjs/swagger';

export class AccountStatementDto {
  @ApiProperty({ description: 'Movement date', example: '2024-01-15' })
  Fecha!: string;

  @ApiProperty({ description: 'Customer name', example: 'John Doe' })
  Cliente!: string;

  @ApiProperty({ description: 'Account number', example: '123456' })
  NumeroCuenta!: string;

  @ApiProperty({ description: 'Account type', example: 'Ahorros' })
  Tipo!: string;

  @ApiProperty({ description: 'Initial balance', example: 1000.0 })
  SaldoInicial!: number;

  @ApiProperty({ description: 'Account status', example: true })
  Estado!: boolean;

  @ApiProperty({ description: 'Movement amount', example: 500.0 })
  Movimiento!: number;

  @ApiProperty({ description: 'Available balance', example: 1500.0 })
  SaldoDisponible!: number;
}
