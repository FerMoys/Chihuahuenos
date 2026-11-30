import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateSeatDto {
  @ApiProperty({ example: 'A1' })
  @IsString()
  @IsNotEmpty()
  seatNumber: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  busId: string;
}