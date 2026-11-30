import api from "./api";
import type { Trip, TripStatus } from "@/entities/Trip";
import type { Seat } from "@/entities/Booking";

export interface TripSearch {
  origin?: string;
  destination?: string;
  date?: string;
}

export interface CreateTripPayload {
  departure: string;
  arrival: string;
  price: number;
  status?: TripStatus;
  routeId: string;
  busId: string;
}

export type UpdateTripPayload = Partial<CreateTripPayload>;

export async function getTrips(): Promise<Trip[]> {
  const { data } = await api.get<Trip[]>("/trips");
  return Array.isArray(data) ? data : [];
}

export async function searchTrips(params: TripSearch) {
  const { data } = await api.get<Trip[]>("/trips/search", { params });
  return data;
}

export async function getTrip(id: string) {
  const { data } = await api.get<Trip>(`/trips/${id}`);
  return data;
}

export async function getTripSeats(tripId: string): Promise<Seat[]> {
  const { data } = await api.get<Seat[]>(`/trips/${tripId}/seats`);
  return data;
}

export async function createTrip(payload: CreateTripPayload): Promise<Trip> {
  const { data } = await api.post<Trip>("/trips", payload);
  return data;
}

export async function updateTrip(
  id: string,
  payload: UpdateTripPayload,
): Promise<Trip> {
  const { data } = await api.patch<Trip>(`/trips/${id}`, payload);
  return data;
}

export async function deleteTrip(id: string): Promise<void> {
  await api.delete(`/trips/${id}`);
}