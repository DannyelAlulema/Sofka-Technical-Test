import { ApiProperty } from '@nestjs/swagger';

export class AccountResponse {
  @ApiProperty({ description: 'Account ID', example: 1 })
  cuentaId!: number;

  @ApiProperty({ description: 'Account number', example: '123456' })
  numeroCuenta!: string;

  @ApiProperty({ description: 'Account type', example: 'Ahorros' })
  tipoCuenta!: string;

  @ApiProperty({ description: 'Initial balance', example: 1000.0 })
  saldoInicial!: number;

  @ApiProperty({ description: 'Account status', example: true })
  estado!: boolean;

  @ApiProperty({ description: 'Customer ID', example: 1 })
  clienteId!: number;
}
