import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateTicketDto {
  @ApiProperty({ example: 'CHH-984321' })
  @IsString()
  @IsNotEmpty()
  ticketCode: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  bookingId: string;
}