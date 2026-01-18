import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, IsBoolean, Min } from 'class-validator';

export class CreateAccountDto {
  @ApiProperty({
    description: 'Account Number',
    example: '478758',
    maxLength: 20,
  })
  @IsString()
  numeroCuenta!: string;

  @ApiProperty({
    description: 'Customer ID associated with the account',
    example: 'CLI001',
  })
  @IsString()
  clienteId!: string;

  @ApiProperty({
    description: 'Account type (e.g., Ahorros, Corriente)',
    example: 'Ahorros',
    maxLength: 50,
  })
  @IsString()
  tipoCuenta!: string;

  @ApiProperty({
    description: 'Initial balance',
    example: 1000.0,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  saldoInicial!: number;

  @ApiProperty({
    description: 'Account status',
    example: true,
  })
  @IsBoolean()
  estado!: boolean;
}
