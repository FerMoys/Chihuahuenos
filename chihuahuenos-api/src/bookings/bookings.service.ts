import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { randomUUID } from 'crypto';

import { Booking } from './entities/booking.entity.js';
import { BookingSeat } from './entities/booking-seat.entity.js';
import { Seat } from '../seats/entities/seat.entity.js';
import { Trip } from '../trips/entities/trip.entity.js';
import { Ticket } from '../tickets/entities/ticket.entity.js';

import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  private readonly reservationMinutes = 10;
  private readonly cancellationHours = 24;

  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(Booking)
    private readonly bookingsRepository: Repository<Booking>,
  ) {}

  // Crear reservación
  async create(userId: string, dto: CreateBookingDto) {
    return this.dataSource.transaction(async (manager) => {
      const trip = await manager.findOne(Trip, {
        where: { id: dto.tripId },
      });

      if (!trip) {
        throw new NotFoundException('Viaje no encontrado');
      }

      if (
        trip.status !== 'SCHEDULED' ||
        trip.departure <= new Date()
      ) {
        throw new BadRequestException(
          'El viaje no está disponible para reservaciones',
        );
      }

      // Bloquear los asientos en orden para evitar interbloqueos.
      const seats = await manager
        .getRepository(Seat)
        .createQueryBuilder('seat')
        .where('seat.id IN (:...ids)', {
          ids: dto.seatIds,
        })
        .orderBy('seat.id', 'ASC')
        .setLock('pessimistic_write')
        .getMany();

      if (seats.length !== dto.seatIds.length) {
        throw new NotFoundException(
          'Uno o varios asientos no existen',
        );
      }

      // Comprobar que todos pertenecen al autobús del viaje.
      if (seats.some((seat) => seat.busId !== trip.busId)) {
        throw new BadRequestException(
          'Uno o varios asientos no pertenecen al autobús de este viaje',
        );
      }

      const seatIds = seats.map((seat) => seat.id);

      // Consultar reservaciones activas de este viaje.
      const occupied = await manager
        .getRepository(BookingSeat)
        .createQueryBuilder('bookingSeat')
        .innerJoin('bookingSeat.booking', 'booking')
        .where('booking.tripId = :tripId', {
          tripId: trip.id,
        })
        .andWhere('bookingSeat.seatId IN (:...seatIds)', {
          seatIds,
        })
        .andWhere(
          `(
            booking.status = :confirmed
            OR (
              booking.status = :pending
              AND booking.expiresAt > :now
            )
          )`,
          {
            confirmed: 'CONFIRMED',
            pending: 'PENDING',
            now: new Date(),
          },
        )
        .getMany();

      if (occupied.length > 0) {
        throw new ConflictException(
          'Uno o varios asientos ya están reservados o vendidos',
        );
      }

      const now = new Date();
      const expiresAt = new Date(
        now.getTime() + this.reservationMinutes * 60 * 1000,
      );

      const booking = manager.create(Booking, {
        userId,
        tripId: trip.id,
        status: 'PENDING',
        expiresAt,
      });

      const savedBooking = await manager.save(Booking, booking);

      const bookingSeats = seatIds.map((seatId) =>
        manager.create(BookingSeat, {
          bookingId: savedBooking.id,
          seatId,
          lockedUntil: expiresAt,
        }),
      );

      await manager.save(BookingSeat, bookingSeats);

      return {
        message: 'Asientos reservados temporalmente',
        bookingId: savedBooking.id,
        status: savedBooking.status,
        expiresAt,
        seats: seats.map((seat) => ({
          id: seat.id,
          seatNumber: seat.seatNumber,
        })),
      };
    });
  }

  // Consultar reservaciones del usuario autenticado
  async findMyBookings(userId: string) {
    return this.bookingsRepository.find({
      where: { userId },
      relations: {
        trip: {
          route: true,
        },
        bookingSeats: {
          seat: true,
        },
        tickets: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // Consultar una reservación
  async findOne(
    id: string,
    userId: string,
    isAdmin = false,
  ) {
    const booking = await this.bookingsRepository.findOne({
      where: { id },
      relations: {
        trip: {
          route: true,
          bus: true,
        },
        bookingSeats: {
          seat: true,
        },
        tickets: {
          seat: true,
        },
      },
    });

    if (!booking) {
      throw new NotFoundException('Reservación no encontrada');
    }

    if (!isAdmin && booking.userId !== userId) {
      throw new ForbiddenException(
        'No tienes permiso para consultar esta reservación',
      );
    }

    return booking;
  }

  // Confirmar compra y generar boletos
  async confirm(
    id: string,
    userId: string,
  ) {
    const result = await this.dataSource.transaction(async (manager) => {
      const booking = await manager
        .getRepository(Booking)
        .createQueryBuilder('booking')
        .where('booking.id = :id', { id })
        .setLock('pessimistic_write')
        .getOne();

      if (!booking) {
        throw new NotFoundException('Reservación no encontrada');
      }

      if (booking.userId !== userId) {
        throw new ForbiddenException(
          'No puedes confirmar una reservación de otro usuario',
        );
      }

      if (booking.status === 'PENDING' &&
          booking.expiresAt &&
          booking.expiresAt <= new Date()) {
        booking.status = 'EXPIRED';
        await manager.save(Booking, booking);

        return { expired: true };
      }

      if (booking.status !== 'PENDING') {
        throw new ConflictException(
          'La reservación no está pendiente de confirmación',
        );
      }

      const trip = await manager.findOne(Trip, {
        where: { id: booking.tripId },
      });

      if (!trip || trip.status !== 'SCHEDULED' ||
          trip.departure <= new Date()) {
        throw new ConflictException(
          'El viaje ya no está disponible para confirmar la compra',
        );
      }

      const bookingSeats = await manager.find(BookingSeat, {
        where: { bookingId: booking.id },
        relations: { seat: true },
      });

      if (bookingSeats.length === 0) {
        throw new ConflictException(
          'La reservación no contiene asientos',
        );
      }

      const now = new Date();

      // Verificación adicional: no debe existir otra venta activa
      // para el mismo asiento y viaje.
      for (const item of bookingSeats) {
        const otherBooking = await manager
          .getRepository(BookingSeat)
          .createQueryBuilder('bookingSeat')
          .innerJoin('bookingSeat.booking', 'other')
          .where('other.tripId = :tripId', {
            tripId: booking.tripId,
          })
          .andWhere('bookingSeat.seatId = :seatId', {
            seatId: item.seatId,
          })
          .andWhere('other.id != :bookingId', {
            bookingId: booking.id,
          })
          .andWhere(
            `(
              other.status = 'CONFIRMED'
              OR (
                other.status = 'PENDING'
                AND other.expiresAt > :now
              )
            )`,
            { now },
          )
          .getOne();

        if (otherBooking) {
          throw new ConflictException(
            `El asiento ${item.seat.seatNumber} ya no está disponible`,
          );
        }
      }

      booking.status = 'CONFIRMED';
      booking.confirmedAt = now;
      booking.expiresAt = null;

      await manager.save(Booking, booking);

      await manager.update(
        BookingSeat,
        { bookingId: booking.id },
        { lockedUntil: null },
      );

      const tickets = bookingSeats.map((item) =>
        manager.create(Ticket, {
          bookingId: booking.id,
          seatId: item.seatId,
          ticketCode: `CH-${randomUUID().toUpperCase()}`,
          status: 'VALID',
        }),
      );

      const savedTickets = await manager.save(Ticket, tickets);

      return {
        expired: false,
        bookingId: booking.id,
        status: booking.status,
        confirmedAt: now,
        tickets: savedTickets.map((ticket) => ({
          id: ticket.id,
          ticketCode: ticket.ticketCode,
          seatId: ticket.seatId,
        })),
      };
    });

    if (result.expired) {
      throw new ConflictException(
        'La reservación expiró. Debes seleccionar nuevamente los asientos.',
      );
    }

    return {
      message: 'Compra confirmada correctamente',
      ...result,
    };
  }

  // Cancelar reservación
  async cancel(
    id: string,
    userId: string,
    isAdmin = false,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const booking = await manager
        .getRepository(Booking)
        .createQueryBuilder('booking')
        .where('booking.id = :id', { id })
        .setLock('pessimistic_write')
        .getOne();

      if (!booking) {
        throw new NotFoundException('Reservación no encontrada');
      }

      if (!isAdmin && booking.userId !== userId) {
        throw new ForbiddenException(
          'No puedes cancelar esta reservación',
        );
      }

      if (
        booking.status !== 'PENDING' &&
        booking.status !== 'CONFIRMED'
      ) {
        throw new ConflictException(
          'La reservación no se puede cancelar',
        );
      }

      const trip = await manager.findOne(Trip, {
        where: { id: booking.tripId },
      });

      if (!trip) {
        throw new NotFoundException('Viaje no encontrado');
      }

      if (
        !isAdmin &&
        trip.departure.getTime() - Date.now() <
          this.cancellationHours * 60 * 60 * 1000
      ) {
        throw new BadRequestException(
          'Solo puedes cancelar hasta 24 horas antes de la salida',
        );
      }

      booking.status = 'CANCELLED';

      await manager.save(Booking, booking);

      await manager.update(
        Ticket,
        { bookingId: booking.id },
        { status: 'CANCELLED' },
      );

      return {
        message: 'Reservación cancelada correctamente',
        bookingId: booking.id,
        status: booking.status,
      };
    });
  }

  // Liberar reservaciones expiradas
  async expirePendingBookings() {
    const now = new Date();

    const result = await this.bookingsRepository
      .createQueryBuilder()
      .update(Booking)
      .set({ status: 'EXPIRED' })
      .where('status = :status', { status: 'PENDING' })
      .andWhere('"expiresAt" <= :now', { now })
      .execute();

    return result.affected ?? 0;
  }
}