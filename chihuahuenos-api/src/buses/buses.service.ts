import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Bus } from './entities/bus.entity.js';
import { Seat } from '../seats/entities/seat.entity.js';
import { CreateBusDto } from './dto/create-bus.dto.js';
import { UpdateBusDto } from './dto/update-bus.dto.js';

@Injectable()
export class BusesService {
  constructor(
    @InjectRepository(Bus)
    private readonly busesRepository: Repository<Bus>,

    @InjectRepository(Seat)
    private readonly seatsRepository: Repository<Seat>,
  ) {}

  async create(createBusDto: CreateBusDto) {
    const existingBus = await this.busesRepository.findOne({
      where: { plate: createBusDto.plate.trim().toUpperCase() },
    });

    if (existingBus) {
      throw new ConflictException('La placa ya está registrada');
    }

    const bus = this.busesRepository.create({
      plate: createBusDto.plate.trim().toUpperCase(),
      model: createBusDto.model.trim(),
      capacity: createBusDto.capacity,

      seats: Array.from(
        { length: createBusDto.capacity },
        (_, index) => {
          return {
            seatNumber: String(index + 1),
          } as Seat;
        },
      ),
    });

    return this.busesRepository.save(bus);
  }

  async findAll() {
    return this.busesRepository.find({
      relations: {
        seats: true,
      },
      order: {
        plate: 'ASC',
      },
    });
  }

  async findOne(id: string) {
    const bus = await this.busesRepository.findOne({
      where: { id },
      relations: {
        seats: true,
        trips: true,
      },
    });

    if (!bus) {
      throw new NotFoundException('Autobús no encontrado');
    }

    return bus;
  }

  async update(id: string, updateBusDto: UpdateBusDto) {
    const bus = await this.findOne(id);

    if (updateBusDto.plate) {
      const plate = updateBusDto.plate.trim().toUpperCase();

      const existingBus = await this.busesRepository.findOne({
        where: { plate },
      });

      if (existingBus && existingBus.id !== id) {
        throw new ConflictException('La placa ya está registrada');
      }

      bus.plate = plate;
    }

    if (updateBusDto.model) {
      bus.model = updateBusDto.model.trim();
    }

    if (
      updateBusDto.capacity !== undefined &&
      updateBusDto.capacity !== bus.capacity
    ) {
      throw new BadRequestException(
        'No se puede modificar la capacidad de un autobús registrado. Registra otro autobús para utilizar una distribución diferente de asientos.',
      );
    }

    return this.busesRepository.save(bus);
  }

  async remove(id: string) {
    const bus = await this.findOne(id);

    if (bus.trips.length > 0) {
      throw new BadRequestException(
        'No se puede eliminar un autobús que tiene viajes asociados',
      );
    }

    await this.busesRepository.remove(bus);

    return {
      message: 'Autobús eliminado correctamente',
    };
  }
}