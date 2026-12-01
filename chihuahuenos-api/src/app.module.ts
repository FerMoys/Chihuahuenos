import { DatabaseSeedModule } from './database-seed/database-seed.module.js';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';

import { User } from './users/entities/users.entity.js';
import { Route } from './routes/entities/route.entity.js';
import { Bus } from './buses/entities/bus.entity.js';
import { Seat } from './seats/entities/seat.entity.js';
import { Trip } from './trips/entities/trip.entity.js';
import { Booking } from './bookings/entities/booking.entity.js';
import { BookingSeat } from './bookings/entities/booking-seat.entity.js';
import { Ticket } from './tickets/entities/ticket.entity.js';
import { IdentityDocument } from './identity-documents/entities/identity-document.entity.js';

import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { RoutesModule } from './routes/routes.module.js';
import { BusesModule } from './buses/buses.module.js';
import { TripsModule } from './trips/trips.module.js';
import { SeatsModule } from './seats/seats.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { TicketsModule } from './tickets/tickets.module.js';
import { IdentityDocumentsModule } from './identity-documents/identity-documents.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    SeatsModule,
    BookingsModule,
    TicketsModule,
    ScheduleModule.forRoot(),

    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DATABASE_HOST', 'localhost'),
        port: Number(config.get<number>('DATABASE_PORT', 5432)),
        username: config.get<string>('DATABASE_USER'),
        password: config.get<string>('DATABASE_PASSWORD'),
        database: config.get<string>('DATABASE_NAME'),
        entities: [
          User,
          Route,
          Bus,
          Seat,
          Trip,
          Booking,
          BookingSeat,
          Ticket,
          IdentityDocument,
        ],
        synchronize: config.get<string>('TYPEORM_SYNC') === 'true',
        autoLoadEntities: true,
      }),
    }),

    AuthModule,
    UsersModule,
    RoutesModule,
    BusesModule,
    TripsModule,
    SeatsModule,
    BookingsModule,
    TicketsModule,
    IdentityDocumentsModule,

    // Seed al final, después de configurar TypeORM
    DatabaseSeedModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}