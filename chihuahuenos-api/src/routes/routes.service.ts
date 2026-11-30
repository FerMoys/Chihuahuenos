import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, Not } from 'typeorm';

import { Route } from './entities/route.entity.js';
import { CreateRouteDto } from './dto/create-route.dto.js';
import { UpdateRouteDto } from './dto/update-route.dto.js';

@Injectable()
export class RoutesService {
  constructor(
    @InjectRepository(Route)
    private readonly routesRepository: Repository<Route>,
  ) {}

  async create(createRouteDto: CreateRouteDto) {
    const origin = createRouteDto.origin.trim();
    const destination = createRouteDto.destination.trim();

    if (origin.toLowerCase() === destination.toLowerCase()) {
      throw new BadRequestException(
        'El origen y destino no pueden ser iguales',
      );
    }

    const existingRoute = await this.routesRepository.findOne({
      where: {
        origin: ILike(origin),
        destination: ILike(destination),
      },
    });

    if (existingRoute) {
      throw new ConflictException('Esta ruta ya está registrada');
    }

    const route = this.routesRepository.create({
      origin,
      destination,
      active: createRouteDto.active ?? true,
    });

    return this.routesRepository.save(route);
  }

  async findAll() {
    return this.routesRepository.find({
      order: {
        origin: 'ASC',
      },
    });
  }

  async findActive() {
    return this.routesRepository.find({
      where: { active: true },
      order: { origin: 'ASC' },
    });
  }

  async findOne(id: string) {
    const route = await this.routesRepository.findOne({
      where: { id },
      relations: { trips: true },
    });

    if (!route) {
      throw new NotFoundException('Ruta no encontrada');
    }

    return route;
  }

  async update(id: string, updateRouteDto: UpdateRouteDto) {
    const route = await this.findOne(id);

    const origin = updateRouteDto.origin?.trim() ?? route.origin;
    const destination =
      updateRouteDto.destination?.trim() ?? route.destination;

    if (origin.toLowerCase() === destination.toLowerCase()) {
      throw new BadRequestException(
        'El origen y destino no pueden ser iguales',
      );
    }

    const duplicate = await this.routesRepository.findOne({
      where: {
        origin: ILike(origin),
        destination: ILike(destination),
        id: Not(id),
      },
    });

    if (duplicate) {
      throw new ConflictException('Ya existe una ruta con esos datos');
    }

    Object.assign(route, {
      ...updateRouteDto,
      origin,
      destination,
    });

    return this.routesRepository.save(route);
  }

  async remove(id: string) {
    const route = await this.findOne(id);

    // No eliminamos físicamente una ruta para conservar
    // el historial de viajes asociados.
    route.active = false;

    await this.routesRepository.save(route);

    return {
      message: 'Ruta desactivada correctamente',
    };
  }
}