import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import type { Relation } from 'typeorm';

import { Booking } from '../../bookings/entities/booking.entity.js';
import { Seat } from '../../seats/entities/seat.entity.js';

@Entity('tickets')
@Unique(['bookingId', 'seatId'])
export class Ticket {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text', { unique: true })
  ticketCode: string;

  @Column('text', { default: 'VALID' })
  status: string;

  @ManyToOne(
    () => Booking,
    (booking) => booking.tickets,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'bookingId' })
  booking: Relation<Booking>;

  @Column('uuid')
  bookingId: string;

  @ManyToOne(() => Seat)
  @JoinColumn({ name: 'seatId' })
  seat: Relation<Seat>;

  @Column('uuid')
  seatId: string;
}