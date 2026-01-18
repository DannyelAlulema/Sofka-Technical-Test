import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, Min } from 'class-validator';

export class CreateMovementDto {
  @ApiProperty({
    description: 'Movement type (e.g., Deposito, Retiro)',
    example: 'Deposito',
  })
  @IsString()
  tipoMovimiento!: string;

  @ApiProperty({
    description: 'Movement amount',
    example: 500.0,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  valor!: number;

  @ApiProperty({
    description: 'Account Number',
    example: '478758',
    maxLength: 20,
  })
  @IsString()
  numeroCuenta!: string;
}
