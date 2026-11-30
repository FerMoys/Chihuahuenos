import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';

import {
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { SeatsService } from './seats.service.js';

@ApiTags('Seats')
@Controller('trips/:tripId/seats')
export class SeatsController {
  constructor(
    private readonly seatsService: SeatsService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Consultar disponibilidad de asientos de un viaje',
  })
  findAvailability(
    @Param('tripId', ParseUUIDPipe) tripId: string,
  ) {
    return this.seatsService.findAvailability(tripId);
  }
}