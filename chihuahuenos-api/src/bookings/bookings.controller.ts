import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Req,
  UseGuards,
  ParseUUIDPipe,
  ForbiddenException,
} from '@nestjs/common';

import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { BookingsService } from './bookings.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@ApiTags('Bookings')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('bookings')
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Reservar uno o varios asientos' })
  create(
    @Req() req: any,
    @Body() dto: CreateBookingDto,
  ) {
    return this.bookingsService.create(
      req.user.id,
      dto,
    );
  }

  @Get('my-bookings')
  @ApiOperation({ summary: 'Consultar mis reservaciones' })
  findMyBookings(@Req() req: any) {
    return this.bookingsService.findMyBookings(
      req.user.id,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar una reservación' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ) {
    const isAdmin = req.user.roles?.includes('Admin') ?? false;

    return this.bookingsService.findOne(
      id,
      req.user.id,
      isAdmin,
    );
  }

  @Post(':id/confirm')
  @ApiOperation({ summary: 'Confirmar compra y generar boletos' })
  confirm(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ) {
    return this.bookingsService.confirm(
      id,
      req.user.id,
    );
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancelar reservación' })
  cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ) {
    const isAdmin = req.user.roles?.includes('Admin') ?? false;

    return this.bookingsService.cancel(
      id,
      req.user.id,
      isAdmin,
    );
  }
}