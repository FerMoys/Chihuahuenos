import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsIn } from 'class-validator';

export class CreateTripDto {
  @ApiProperty({ example: '2026-12-01T08:00:00.000Z' })
  @IsDateString()
  departure: string;

  @ApiProperty({ example: '2026-12-01T08:00:00.000Z' })
  @IsDateString()
  arrival: string;

  @ApiProperty({ example: 850.0 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price: number;

  @ApiPropertyOptional({ default: 'SCHEDULED', example: 'SCHEDULED' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @IsIn([
  'SCHEDULED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
    ])
  status?: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  routeId: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  busId: string;
}