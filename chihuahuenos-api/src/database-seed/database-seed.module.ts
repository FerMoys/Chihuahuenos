import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../users/entities/users.entity.js';
import { Route } from '../routes/entities/route.entity.js';
import { Bus } from '../buses/entities/bus.entity.js';
import { Trip } from '../trips/entities/trip.entity.js';
import { Seat } from '../seats/entities/seat.entity.js';

import { DatabaseSeedService } from './database-seed.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Route,
      Bus,
      Trip,
      Seat,
    ]),
  ],
  providers: [DatabaseSeedService],
})
export class DatabaseSeedModule {}