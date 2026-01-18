import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsBoolean, IsOptional, IsNumber, Min } from 'class-validator';

export class UpdateAccountDto {
  @ApiProperty({
    description: 'Customer ID associated with the account',
    example: 'CLI001',
  })
  @IsString()
  clienteId!: string;

  @ApiProperty({
    description: 'Account Number',
    example: '478758',
    maxLength: 20,
  })
  @IsString()
  numeroCuenta!: string;

  @ApiProperty({
    description: 'Account type',
    example: 'Corriente',
    required: false,
  })
  @IsOptional()
  @IsString()
  tipoCuenta?: string;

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
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  estado?: boolean;
}
