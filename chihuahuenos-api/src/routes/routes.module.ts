import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Route } from './entities/route.entity.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { RoutesService } from './routes.service.js';
import { RoutesController } from './routes.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Route])],
  controllers: [RoutesController],
  providers: [RoutesService, RolesGuard],
  exports: [RoutesService],
})
export class RoutesModule {}