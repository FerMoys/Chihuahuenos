import api from "./api";
import type { Bus } from "@/entities/Bus";

export async function getBuses(): Promise<Bus[]> {
  const { data } = await api.get<Bus[]>("/buses");
  return Array.isArray(data) ? data : [];
}

export async function createBus(payload: Omit<Bus, "id">): Promise<Bus> {
  const { data } = await api.post<Bus>("/buses", payload);
  return data;
}

export async function updateBus(id: string, payload: Partial<Bus>): Promise<Bus> {
  const { data } = await api.patch<Bus>(`/buses/${id}`, payload);
  return data;
}

export async function deleteBus(id: string): Promise<void> {
  await api.delete(`/buses/${id}`);
}