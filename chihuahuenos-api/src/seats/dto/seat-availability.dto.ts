import { ApiProperty } from '@nestjs/swagger';

export class SeatAvailabilityDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  seatNumber: string;

  @ApiProperty({ enum: ['AVAILABLE', 'RESERVED', 'SOLD'] })
  status: 'AVAILABLE' | 'RESERVED' | 'SOLD';
}