import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Bus } from './entities/bus.entity.js';
import { Seat } from '../seats/entities/seat.entity.js';

import { BusesService } from './buses.service.js';
import { BusesController } from './buses.controller.js';
import { RolesGuard } from '../common/guards/roles.guard.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Bus, Seat]),
  ],
  controllers: [BusesController],
  providers: [BusesService, RolesGuard],
  exports: [BusesService],
})
export class BusesModule {}