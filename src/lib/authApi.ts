import { api } from "./api";
import type { LoginResponse, Role } from "@/types";

export interface SignupPayload {
  email: string;
  password: string;
  name: string;
  role: Role;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export async function signup(payload: SignupPayload): Promise<void> {
  await api.post("/api/auth/signup", payload);
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const res = await api.post<LoginResponse>("/api/auth/login", payload);
  return res.data;
}

export async function logout(): Promise<void> {
  await api.post("/api/auth/logout");
}
