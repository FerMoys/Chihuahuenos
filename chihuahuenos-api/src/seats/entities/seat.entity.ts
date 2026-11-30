import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Bus } from '../../buses/entities/bus.entity.js';
import { BookingSeat } from '../../bookings/entities/booking-seat.entity.js';
import type { Relation } from 'typeorm';

@Entity('seats')
@Unique(['bus', 'seatNumber'])
export class Seat {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text')
  seatNumber: string;

  @ManyToOne(() => Bus, (bus) => bus.seats, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'busId' })
  bus:  Relation<Bus>;

  @Column('uuid')
  busId: string;

  @OneToMany(() => BookingSeat, (bookingSeat) => bookingSeat.seat)
  bookingSeats:  Relation<BookingSeat[]>;
}