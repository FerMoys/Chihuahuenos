import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Trip } from '../trips/entities/trip.entity.js';
import { BookingSeat } from '../bookings/entities/booking-seat.entity.js';

@Injectable()
export class SeatsService {
  constructor(
    @InjectRepository(Trip)
    private readonly tripsRepository: Repository<Trip>,

    @InjectRepository(BookingSeat)
    private readonly bookingSeatsRepository: Repository<BookingSeat>,
  ) {}

  async findAvailability(tripId: string) {
    const trip = await this.tripsRepository.findOne({
      where: { id: tripId },
      relations: {
        bus: {
          seats: true,
        },
      },
    });

    if (!trip) {
      throw new NotFoundException('Viaje no encontrado');
    }

    const now = new Date();

    const occupied = await this.bookingSeatsRepository
      .createQueryBuilder('bookingSeat')
      .innerJoin('bookingSeat.booking', 'booking')
      .where('booking.tripId = :tripId', { tripId })
      .andWhere(
        `(
          booking.status = :confirmed
          OR (
            booking.status = :pending
            AND booking.expiresAt > :now
          )
        )`,
        {
          confirmed: 'CONFIRMED',
          pending: 'PENDING',
          now,
        },
      )
      .select('bookingSeat.seatId', 'seatId')
      .addSelect('booking.status', 'bookingStatus')
      .getRawMany();

    const occupiedMap = new Map<string, string>();

    for (const item of occupied) {
      occupiedMap.set(item.seatId, item.bookingStatus);
    }

    return trip.bus.seats.map((seat) => {
      const status = occupiedMap.get(seat.id);

      return {
        id: seat.id,
        seatNumber: seat.seatNumber,
        status: status === 'CONFIRMED'
          ? 'SOLD'
          : status === 'PENDING'
            ? 'RESERVED'
            : 'AVAILABLE',
      };
    });
  }
}