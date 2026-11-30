import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Seat } from './entities/seat.entity.js';
import { Trip } from '../trips/entities/trip.entity.js';
import { BookingSeat } from '../bookings/entities/booking-seat.entity.js';

import { SeatsService } from './seats.service.js';
import { SeatsController } from './seats.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Seat,
      Trip,
      BookingSeat,
    ]),
  ],
  controllers: [SeatsController],
  providers: [SeatsService],
  exports: [SeatsService],
})
export class SeatsModule {}