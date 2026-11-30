import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { BookingsService } from './bookings.service.js';

@Injectable()
export class BookingExpirationService {
  private readonly logger = new Logger(
    BookingExpirationService.name,
  );

  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async handleExpiration() {
    const expired =
      await this.bookingsService.expirePendingBookings();

    if (expired > 0) {
      this.logger.log(
        `${expired} reservaciones expiradas y liberadas`,
      );
    }
  }
}