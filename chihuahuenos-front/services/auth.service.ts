import api from "./api";
import type { User } from "@/entities/User";

export interface LoginPayload { userEmail: string; userPassword: string }
export interface RegisterPayload {
  userName: string;
  userPhoneNumber: string;
  userEmail: string;
  userPassword: string;
}

export async function login(payload: LoginPayload) {
  const { data } = await api.post("/auth/login", payload);
  // Ajusta access_token si tu AuthController utiliza otro nombre.
  const token = data.access_token ?? data.accessToken ?? data.token;
  if (!token) throw new Error("La respuesta de login no contiene access_token.");
  localStorage.setItem("access_token", token);
  if (data.user) localStorage.setItem("current_user", JSON.stringify(data.user));
  document.cookie = `auth_token=${token}; path=/; max-age=${60 * 60 * 24}; samesite=lax`;
  return data;
}

export async function register(payload: RegisterPayload) {
  const { data } = await api.post("/auth/register", payload);
  return data;
}

export function logout() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("current_user");
  document.cookie = "auth_token=; path=/; max-age=0; samesite=lax";
  window.location.href = "/login";
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null;
  const value = localStorage.getItem("current_user");
  return value ? JSON.parse(value) as User : null;
}
