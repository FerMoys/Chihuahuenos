import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Booking } from '../../bookings/entities/booking.entity.js';
import { IdentityDocument } from '../../identity-documents/entities/identity-document.entity.js';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text')
  userName: string;

  @Column('text')
  userPhoneNumber: string;

  @Column({
    type: 'text',
    unique: true,
  })
  userEmail: string;

  @Column('text')
  userPassword: string;

  @Column('simple-array', {
    default: 'Client',
  })
  userRoles: string[];

  @OneToMany(() => Booking, (booking) => booking.user)
  bookings: Booking[];

  @OneToMany(() => IdentityDocument, (doc) => doc.user)
  identityDocuments: IdentityDocument[];
}