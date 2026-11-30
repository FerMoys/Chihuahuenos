import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Route } from '../../routes/entities/route.entity.js';
import { Bus } from '../../buses/entities/bus.entity.js';
import { Booking } from '../../bookings/entities/booking.entity.js';

@Entity('trips')
export class Trip {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('timestamptz')
  departure: Date;
  @Column('timestamptz')
  arrival: Date;

  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @Column('text', { default: 'SCHEDULED' })
  status: string;

  @ManyToOne(() => Route, (route) => route.trips)
  @JoinColumn({ name: 'routeId' })
  route: Route;

  @Column('uuid')
  routeId: string;

  @ManyToOne(() => Bus, (bus) => bus.trips)
  @JoinColumn({ name: 'busId' })
  bus: Bus;

  @Column('uuid')
  busId: string;

  @OneToMany(() => Booking, (booking) => booking.trip)
  bookings: Booking[];
}