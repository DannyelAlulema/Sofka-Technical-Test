import { ApiProperty } from '@nestjs/swagger';

export class CustomerResponse {
  @ApiProperty({ example: 'CLI001' })
  clienteId!: string;

  @ApiProperty({ example: 'Jose Lema' })
  nombre!: string;

  @ApiProperty({ example: 'MASCULINO' })
  genero!: string;

  @ApiProperty({ example: 35 })
  edad!: number;

  @ApiProperty({ example: '1234567890' })
  identificacion!: string;

  @ApiProperty({ example: 'Otavalo sn y principal' })
  direccion!: string;

  @ApiProperty({ example: '098254785' })
  telefono!: string;

  @ApiProperty({ example: true })
  estado!: boolean;
}
