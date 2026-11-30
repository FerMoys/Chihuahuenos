import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Ticket } from './entities/ticket.entity.js';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketsRepository: Repository<Ticket>,
  ) {}

  async findMyTickets(userId: string) {
    return this.ticketsRepository
      .createQueryBuilder('ticket')
      .innerJoinAndSelect('ticket.booking', 'booking')
      .innerJoinAndSelect('booking.trip', 'trip')
      .innerJoinAndSelect('trip.route', 'route')
      .innerJoinAndSelect('ticket.seat', 'seat')
      .where('booking.userId = :userId', { userId })
      .orderBy('booking.confirmedAt', 'DESC')
      .getMany();
  }

  async findOne(
    id: string,
    userId: string,
    isAdmin = false,
  ) {
    const ticket = await this.ticketsRepository.findOne({
      where: { id },
      relations: {
        booking: {
          user: true,
          trip: {
            route: true,
            bus: true,
          },
        },
        seat: true,
      },
    });

    if (!ticket) {
      throw new NotFoundException('Boleto no encontrado');
    }

    if (
      !isAdmin &&
      ticket.booking.userId !== userId
    ) {
      throw new ForbiddenException(
        'No tienes permiso para consultar este boleto',
      );
    }

    return ticket;
  }

  async verify(id: string) {
    const ticket = await this.ticketsRepository.findOne({
      where: { id },
      relations: {
        booking: {
          trip: {
            route: true,
          },
        },
        seat: true,
      },
    });

    if (!ticket) {
      throw new NotFoundException('Boleto no encontrado');
    }

    return {
      valid:
        ticket.status === 'VALID' &&
        ticket.booking.status === 'CONFIRMED',
      ticketCode: ticket.ticketCode,
      status: ticket.status,
      passenger: ticket.booking.userId,
      route: ticket.booking.trip.route,
      departure: ticket.booking.trip.departure,
      seatNumber: ticket.seat.seatNumber,
    };
  }
}