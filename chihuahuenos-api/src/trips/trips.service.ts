import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual, DataSource } from 'typeorm';

import { Trip } from './entities/trip.entity.js';
import { Route } from '../routes/entities/route.entity.js';
import { Bus } from '../buses/entities/bus.entity.js';
import { Booking } from '../bookings/entities/booking.entity.js';

import { CreateTripDto } from './dto/create-trip.dto.js';
import { UpdateTripDto } from './dto/update-trip.dto.js';

@Injectable()
export class TripsService {
  private readonly validStatuses = [
    'SCHEDULED',
    'IN_PROGRESS',
    'COMPLETED',
    'CANCELLED',
  ];

  constructor(
    @InjectRepository(Booking)
    private readonly bookingsRepository: Repository<Booking>,
    private readonly dataSource: DataSource,
    @InjectRepository(Trip)
    private readonly tripsRepository: Repository<Trip>,

    @InjectRepository(Route)
    private readonly routesRepository: Repository<Route>,

    @InjectRepository(Bus)
    private readonly busesRepository: Repository<Bus>,
  ) {}


  async create(createTripDto: CreateTripDto) {
    const departure = new Date(createTripDto.departure);
    const arrival = new Date(createTripDto.arrival);

    if (
      Number.isNaN(departure.getTime()) ||
      Number.isNaN(arrival.getTime())
    ) {
      throw new BadRequestException(
        'Las fechas del viaje son inválidas',
      );
    }

    if (departure <= new Date()) {
      throw new BadRequestException(
        'La fecha de salida debe ser futura',
      );
    }

    if (arrival <= departure) {
      throw new BadRequestException(
        'La llegada debe ser posterior a la salida',
      );
    }

    const status = createTripDto.status ?? 'SCHEDULED';

    if (!this.validStatuses.includes(status)) {
      throw new BadRequestException('Estado de viaje inválido');
    }

    return this.dataSource.transaction(async (manager) => {
      const bus = await manager
        .getRepository(Bus)
        .createQueryBuilder('bus')
        .where('bus.id = :id', {
          id: createTripDto.busId,
        })
        .setLock('pessimistic_write')
        .getOne();

      if (!bus) {
        throw new NotFoundException('Autobús no encontrado');
      }

      const route = await manager.findOne(Route, {
        where: {
          id: createTripDto.routeId,
          active: true,
        },
      });

      if (!route) {
        throw new NotFoundException(
          'La ruta no existe o está desactivada',
        );
      }

      await this.validateBusSchedule(
        manager,
        bus.id,
        departure,
        arrival,
      );

      const trip = manager.create(Trip, {
        departure,
        arrival,
        price: createTripDto.price,
        status,
        routeId: route.id,
        busId: bus.id,
      });

      return manager.save(Trip, trip);
    });
  }

  async findAll() {
    return this.tripsRepository.find({
      relations: {
        route: true,
        bus: true,
      },
      order: {
        departure: 'ASC',
      },
    });
  }

  async findOne(id: string) {
    const trip = await this.tripsRepository.findOne({
      where: { id },
      relations: {
        route: true,
        bus: {
          seats: true,
        },
      },
    });

    if (!trip) {
      throw new NotFoundException('Viaje no encontrado');
    }

    return trip;
  }

  async findScheduled() {
    return this.tripsRepository.find({
      where: {
        status: 'SCHEDULED',
        departure: MoreThanOrEqual(new Date()),
        route: {
          active: true,
        },
      },
      relations: {
        route: true,
        bus: true,
      },
      order: {
        departure: 'ASC',
      },
    });
  }

  async search(
    origin?: string,
    destination?: string,
    date?: string,
  ) {
    const query = this.tripsRepository
      .createQueryBuilder('trip')
      .leftJoinAndSelect('trip.route', 'route')
      .leftJoinAndSelect('trip.bus', 'bus')
      .where('trip.status = :status', {
        status: 'SCHEDULED',
      })
      .andWhere('route.active = true')
      .andWhere('trip.departure >= :now', {
        now: new Date(),
      });

    if (origin) {
      query.andWhere(
        'LOWER(route.origin) = LOWER(:origin)',
        { origin: origin.trim() },
      );
    }

    if (destination) {
      query.andWhere(
        'LOWER(route.destination) = LOWER(:destination)',
        { destination: destination.trim() },
      );
    }

    if (date) {
      const start = new Date(`${date}T00:00:00`);
      const end = new Date(`${date}T23:59:59.999`);

      if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime())
      ) {
        throw new BadRequestException('Fecha de búsqueda inválida');
      }

      query
        .andWhere('trip.departure >= :start', { start })
        .andWhere('trip.departure <= :end', { end });
    }

    return query.orderBy('trip.departure', 'ASC').getMany();
  }

  async update(id: string, updateTripDto: UpdateTripDto) {
    const bookings = await this.bookingsRepository
      .createQueryBuilder('booking')
      .where('booking.tripId = :tripId', {
        tripId: id,
      })
      .andWhere(
        `(
          booking.status = 'CONFIRMED'
          OR (
            booking.status = 'PENDING'
            AND booking.expiresAt > :now
          )
        )`,
        { now: new Date() },
      )
      .getCount();

    const changesSchedule =
      updateTripDto.departure !== undefined ||
      updateTripDto.arrival !== undefined ||
      updateTripDto.busId !== undefined ||
      updateTripDto.routeId !== undefined;

    if (bookings > 0 && changesSchedule) {
      throw new ConflictException(
        'No se puede modificar el horario, autobús o ruta porque existen reservaciones activas o confirmadas',
      );
    }

    const trip = await this.findOne(id);

    if (trip.status === 'CANCELLED' || trip.status === 'COMPLETED') {
      throw new BadRequestException(
        'No se puede modificar un viaje cancelado o finalizado',
      );
    }

    const routeId = updateTripDto.routeId ?? trip.routeId;
    const busId = updateTripDto.busId ?? trip.busId;

    if (updateTripDto.routeId) {
      const route = await this.routesRepository.findOne({
        where: {
          id: routeId,
          active: true,
        },
      });

      if (!route) {
        throw new NotFoundException(
          'La ruta no existe o está desactivada',
        );
      }
    }

    if (updateTripDto.busId) {
      const bus = await this.busesRepository.findOne({
        where: { id: busId },
      });

      if (!bus) {
        throw new NotFoundException('Autobús no encontrado');
      }
    }

    const departure = updateTripDto.departure
      ? new Date(updateTripDto.departure)
      : trip.departure;

    if (Number.isNaN(departure.getTime()) || departure <= new Date()) {
      throw new BadRequestException(
        'La fecha de salida debe ser futura',
      );
    }

    const arrival = updateTripDto.arrival
      ? new Date(updateTripDto.arrival)
      : trip.arrival;

    if (updateTripDto.status) {
      if (!this.validStatuses.includes(updateTripDto.status)) {
        throw new BadRequestException('Estado de viaje inválido');
      }

      if (
        trip.status === 'IN_PROGRESS' &&
        updateTripDto.status === 'SCHEDULED'
      ) {
        throw new BadRequestException(
          'No se puede regresar un viaje en curso a programado',
        );
      }
    }

    // --- REEMPLAZA DESDE AQUÍ (el antiguo existingTrip + Object.assign + save) ---
    return this.dataSource.transaction(async (manager) => {
      await manager
        .getRepository(Bus)
        .createQueryBuilder('bus')
        .where('bus.id = :id', { id: busId })
        .setLock('pessimistic_write')
        .getOneOrFail();

      await this.validateBusSchedule(
        manager,
        busId,
        departure,
        arrival,
        id,
      );

      Object.assign(trip, {
        ...updateTripDto,
        routeId,
        busId,
        departure,
        ...(arrival !== undefined ? { arrival } : {}),
      });

      return manager.getRepository(Trip).save(trip);
    });
  }

  async remove(id: string) {
    const trip = await this.findOne(id);

    if (trip.status === 'IN_PROGRESS' || trip.status === 'COMPLETED') {
      throw new BadRequestException(
        'No se puede cancelar un viaje en curso o finalizado',
      );
    }
    const confirmedBookings = await this.bookingsRepository.count({
      where: {
        tripId: id,
        status: 'CONFIRMED',
      },
    });

    if (confirmedBookings > 0) {
      throw new ConflictException(
        'No se puede cancelar automáticamente un viaje con boletos confirmados. Se requiere un proceso de cancelación y atención a los pasajeros.',
      );
    }

    trip.status = 'CANCELLED';

    await this.tripsRepository.save(trip);

    return {
      message: 'Viaje cancelado correctamente',
    };
  }
  private async validateBusSchedule(
    manager: any,
    busId: string,
    departure: Date,
    arrival: Date,
    excludeTripId?: string,
  ) {
    if (arrival <= departure) {
      throw new BadRequestException(
        'La llegada debe ser posterior a la salida',
      );
    }

    const query = manager
      .getRepository(Trip)
      .createQueryBuilder('trip')
      .where('trip.busId = :busId', { busId })
      .andWhere('trip.status != :cancelled', {
        cancelled: 'CANCELLED',
      })
      .andWhere('trip.departure < :arrival', { arrival })
      .andWhere('trip.arrival > :departure', { departure });

    if (excludeTripId) {
      query.andWhere('trip.id != :excludeTripId', {
        excludeTripId,
      });
    }

    const overlapping = await query.getOne();

    if (overlapping) {
      throw new ConflictException(
        'El autobús ya tiene otro viaje programado durante ese horario',
      );
    }
  }
}