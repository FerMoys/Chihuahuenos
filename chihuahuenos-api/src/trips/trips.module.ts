import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TripsController } from './trips.controller.js';
import { TripsService } from './trips.service.js';

import { Trip } from './entities/trip.entity.js';
import { Route } from '../routes/entities/route.entity.js';
import { Bus } from '../buses/entities/bus.entity.js';
import { Booking } from '../bookings/entities/booking.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Trip,
      Route,
      Bus,
      Booking,
    ]),
  ],
  controllers: [TripsController],
  providers: [TripsService],
})
export class TripsModule {}