import { IsString, IsNumber, IsBoolean, IsEnum, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCustomerDto {
  @ApiProperty({ example: 'Jose Lema' })
  @IsString()
  nombre!: string;

  @ApiProperty({ example: 'MASCULINO', enum: ['MASCULINO', 'FEMENINO'] })
  @IsEnum(['MASCULINO', 'FEMENINO'])
  genero!: string;

  @ApiProperty({ example: 35 })
  @IsNumber()
  @Min(0)
  @Max(150)
  edad!: number;

  @ApiProperty({ example: '1234567890' })
  @IsString()
  identificacion!: string;

  @ApiProperty({ example: 'Otavalo sn y principal' })
  @IsString()
  direccion!: string;

  @ApiProperty({ example: '098254785' })
  @IsString()
  telefono!: string;

  @ApiProperty({ example: '1234' })
  @IsString()
  contrasena!: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  estado!: boolean;
}
