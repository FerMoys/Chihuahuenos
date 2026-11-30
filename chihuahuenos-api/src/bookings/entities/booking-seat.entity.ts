import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import type { Relation } from 'typeorm';

import { Booking } from './booking.entity.js';
import { Seat } from '../../seats/entities/seat.entity.js';

@Entity('booking_seats')
@Unique(['bookingId', 'seatId'])
export class BookingSeat {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'timestamptz', nullable: true })
  lockedUntil: Date | null;

  @ManyToOne(
    () => Booking,
    (booking) => booking.bookingSeats,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'bookingId' })
  booking: Relation<Booking>;

  @Column('uuid')
  bookingId: string;

  @ManyToOne(
    () => Seat,
    (seat) => seat.bookingSeats,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'seatId' })
  seat: Relation<Seat>;

  @Column('uuid')
  seatId: string;
}