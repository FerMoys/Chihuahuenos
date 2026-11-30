import api from "./api";
import type { Route } from "@/entities/Route";

export async function getRoutes() {
  const { data } = await api.get<Route[]>("/routes");
  return data;
}
export async function createRoute(payload: Omit<Route, "id">) {
  const { data } = await api.post("/routes", payload);
  return data;
}
export async function updateRoute(id: string, payload: Partial<Route>) {
  const { data } = await api.patch(`/routes/${id}`, payload);
  return data;
}
export async function deleteRoute(id: string) {
  const { data } = await api.delete(`/routes/${id}`);
  return data;
}
