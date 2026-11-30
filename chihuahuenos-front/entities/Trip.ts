import type { Route } from "./Route";

export type TripStatus = "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

export interface Trip {
  id: string;
  departure: string;
  arrival: string;
  price: number | string;
  status: TripStatus;
  routeId: string;
  busId: string;
  route?: Route;
  bus?: { id: string; plate: string; model: string; capacity: number };
}
