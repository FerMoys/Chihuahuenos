import api from "./api";
import type { Booking, Ticket } from "@/entities/Booking";

export async function createBooking(tripId: string, seatIds: string[]) {
  const { data } = await api.post("/bookings", {
    tripId,
    seatIds,
  });

  return {
    ...data,
    id: data.bookingId ?? data.id,
  };
}
export async function getMyBookings() {
  const { data } = await api.get<Booking[]>("/bookings/my-bookings");
  return data;
}
export async function confirmBooking(id: string) {
  const { data } = await api.post<Booking>(`/bookings/${id}/confirm`);
  return data;
}
export async function cancelBooking(id: string) {
  const { data } = await api.patch(`/bookings/${id}/cancel`);
  return data;
}
export async function getMyTickets() {
  const { data } = await api.get<Ticket[]>("/tickets/my-tickets");
  return data;
}
