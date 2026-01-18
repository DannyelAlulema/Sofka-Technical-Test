import { ApiProperty } from '@nestjs/swagger';

export class MovementResponse {
  @ApiProperty({ description: 'Movement ID', example: 1 })
  movimientoId!: number;

  @ApiProperty({ description: 'Movement date', example: '2024-01-15T10:30:00Z' })
  fecha!: string;

  @ApiProperty({ description: 'Movement type', example: 'Deposito' })
  tipoMovimiento!: string;

  @ApiProperty({ description: 'Movement amount', example: 500.0 })
  valor!: number;

  @ApiProperty({ description: 'Balance after movement', example: 1500.0 })
  saldo!: number;

  @ApiProperty({ description: 'Account ID', example: 1 })
  cuentaId!: number;
}
