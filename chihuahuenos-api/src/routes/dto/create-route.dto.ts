import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateRouteDto {
  @ApiProperty({ example: 'Oaxaca' })
  @IsString()
  @IsNotEmpty()
  origin: string;

  @ApiProperty({ example: 'Puebla' })
  @IsString()
  @IsNotEmpty()
  destination: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}