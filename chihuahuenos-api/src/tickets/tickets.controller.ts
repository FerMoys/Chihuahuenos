import {
  Controller,
  Get,
  Param,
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

import { TicketsService } from './tickets.service.js';

@ApiTags('Tickets')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('tickets')
export class TicketsController {
  constructor(
    private readonly ticketsService: TicketsService,
  ) {}

  @Get('my-tickets')
  @ApiOperation({ summary: 'Consultar mis boletos' })
  findMyTickets(@Req() req: any) {
    return this.ticketsService.findMyTickets(
      req.user.id,
    );
  }

  @Get(':id/verify')
  @ApiOperation({ summary: 'Verificar boleto (Admin)' })
  verify(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ) {
    if (!req.user.roles?.includes('Admin')) {
      throw new ForbiddenException(
        'Solo un administrador puede verificar boletos',
      );
    }

    return this.ticketsService.verify(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar boleto' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ) {
    const isAdmin = req.user.roles?.includes('Admin') ?? false;

    return this.ticketsService.findOne(
      id,
      req.user.id,
      isAdmin,
    );
  }
}