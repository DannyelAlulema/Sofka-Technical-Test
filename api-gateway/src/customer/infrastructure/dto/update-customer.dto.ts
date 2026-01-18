import { IsString, IsNumber, IsBoolean, IsEnum, IsOptional, Min, Max } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateCustomerDto {
  @ApiPropertyOptional({ example: 'Jose Lema Actualizado' })
  @IsOptional()
  @IsString()
  nombre?: string;

  @ApiPropertyOptional({ example: 'MASCULINO', enum: ['MASCULINO', 'FEMENINO'] })
  @IsOptional()
  @IsEnum(['MASCULINO', 'FEMENINO'])
  genero?: string;

  @ApiPropertyOptional({ example: 36 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(150)
  edad?: number;

  @ApiPropertyOptional({ example: '1234567890' })
  @IsOptional()
  @IsString()
  identificacion?: string;

  @ApiPropertyOptional({ example: 'Nueva Direccion' })
  @IsOptional()
  @IsString()
  direccion?: string;

  @ApiPropertyOptional({ example: '098254785' })
  @IsOptional()
  @IsString()
  telefono?: string;

  @ApiPropertyOptional({ example: '1234' })
  @IsOptional()
  @IsString()
  contrasena?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  estado?: boolean;
}
