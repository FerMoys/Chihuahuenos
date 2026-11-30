export type BookingStatus = "PENDING" | "CONFIRMED" | "EXPIRED" | "CANCELLED";

export interface Seat {
  id: string;
  seatNumber: string;
  status: "AVAILABLE" | "RESERVED" | "SOLD";
}

export interface BookingSeat {
  id: string;
  seatId: string;
  seat?: Seat;
}

export interface Ticket {
  id: string;
  ticketCode: string;
  status?: string;
  seatId?: string;
  seat?: Seat;
}

export interface Booking {
  id?: string;
  bookingId?: string;
  status: BookingStatus;
  expiresAt: string | null;
  confirmedAt?: string | null;
  tripId: string;
  userId: string;
  trip?: import("./Trip").Trip;
  bookingSeats?: BookingSeat[];
  tickets?: Ticket[];
}