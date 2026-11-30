import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Booking } from './entities/booking.entity.js';
import { BookingSeat } from './entities/booking-seat.entity.js';
import { Seat } from '../seats/entities/seat.entity.js';
import { Trip } from '../trips/entities/trip.entity.js';
import { Ticket } from '../tickets/entities/ticket.entity.js';

import { BookingExpirationService } from './booking-expiration.service.js';
import { BookingsService } from './bookings.service.js';
import { BookingsController } from './bookings.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Booking,
      BookingSeat,
      Seat,
      Trip,
      Ticket,
    ]),
  ],
  controllers: [BookingsController],
  providers: [BookingsService, BookingExpirationService,],
  exports: [BookingsService],
})
export class BookingsModule {}