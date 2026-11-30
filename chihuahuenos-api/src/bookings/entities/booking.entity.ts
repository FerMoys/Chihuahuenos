import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';

import { User } from '../../users/entities/users.entity.js';
import { Trip } from '../../trips/entities/trip.entity.js';
import { Ticket } from '../../tickets/entities/ticket.entity.js';
import { BookingSeat } from './booking-seat.entity.js';

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', default: 'PENDING' })
  status: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  confirmedAt: Date | null;

  @ManyToOne(() => User, (user) => user.bookings)
  @JoinColumn({ name: 'userId' })
  user: Relation<User>;

  @Column('uuid')
  userId: string;

  @ManyToOne(() => Trip, (trip) => trip.bookings)
  @JoinColumn({ name: 'tripId' })
  trip: Relation<Trip>;

  @Column('uuid')
  tripId: string;

  @OneToMany(() => Ticket, (ticket) => ticket.booking)
  tickets: Relation<Ticket[]>;

  @OneToMany(
    () => BookingSeat,
    (bookingSeat) => bookingSeat.booking,
    { cascade: true },
  )
  bookingSeats: Relation<BookingSeat[]>;
}