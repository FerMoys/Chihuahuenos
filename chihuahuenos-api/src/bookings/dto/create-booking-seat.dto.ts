import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsUUID } from 'class-validator';

export class CreateBookingSeatDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  bookingId: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  seatId: string;

  @ApiPropertyOptional({ example: '2026-11-28T18:10:00.000Z' })
  @IsOptional()
  @IsDateString()
  lockedUntil?: string;
}