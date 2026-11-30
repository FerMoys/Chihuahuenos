import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsUUID,
} from 'class-validator';

export class CreateBookingDto {
  @ApiProperty({
    format: 'uuid',
    description: 'Identificador del viaje',
  })
  @IsUUID()
  tripId: string;

  @ApiProperty({
    type: [String],
    description: 'Identificadores de los asientos que se desean reservar',
    example: [
      '51b2e483-ea00-4af3-8b07-373b98182f30',
    ],
  })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  seatIds: string[];
}