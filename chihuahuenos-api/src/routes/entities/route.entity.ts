import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Trip } from '../../trips/entities/trip.entity.js';

@Entity('routes')
export class Route {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text')
  origin: string;

  @Column('text')
  destination: string;

  @Column('boolean', { default: true })
  active?: boolean;

  @OneToMany(() => Trip, (trip) => trip.route)
  trips: Trip[];
}