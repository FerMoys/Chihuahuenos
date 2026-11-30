import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Trip } from '../../trips/entities/trip.entity.js';
import { Seat } from '../../seats/entities/seat.entity.js';

@Entity('buses')
export class Bus {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text', { unique: true })
  plate: string;

  @Column('text')
  model: string;

  @Column('int')
  capacity: number;

  @OneToMany(() => Trip, (trip) => trip.bus)
  trips: Trip[];

  @OneToMany(() => Seat, (seat) => seat.bus, { cascade: true })
  seats: Seat[];
}