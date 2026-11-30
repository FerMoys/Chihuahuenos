import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateBusDto {
  @ApiProperty({ example: 'CHH-402-A' })
  @IsString()
  @IsNotEmpty()
  plate: string;

  @ApiProperty({ example: 'Volvo 9800' })
  @IsString()
  @IsNotEmpty()
  model: string;

  @ApiProperty({ example: 44, minimum: 1 })
  @IsInt()
  @Min(1)
  capacity: number;
}