import api from "./api";
import type { User } from "@/entities/User";

export interface CreateUserPayload {
  userName: string;
  userPhoneNumber: string;
  userEmail?: string;
  userPassword: string;
  userRoles?: string[];
}

export type UpdateUserPayload = Partial<CreateUserPayload>;

export async function getUsers(): Promise<User[]> {
  const { data } = await api.get<User[]>("/users");
  return Array.isArray(data) ? data : [];
}

export async function createUser(payload: CreateUserPayload): Promise<User> {
  const { data } = await api.post<User>("/users", payload);
  return data;
}

export async function updateUser(
  id: string,
  payload: UpdateUserPayload,
): Promise<User> {
  const { data } = await api.patch<User>(`/users/${id}`, payload);
  return data;
}

export async function deleteUser(id: string): Promise<void> {
  await api.delete(`/users/${id}`);
}