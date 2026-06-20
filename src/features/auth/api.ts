import { http } from "@/lib/client/axios";
import type { LoginInput, SessionUser } from "@/lib/schemas/auth";

interface AuthResponse {
  user: SessionUser;
}

export async function loginRequest(input: LoginInput): Promise<SessionUser> {
  const { data } = await http.post<AuthResponse>("/auth/login", input);
  return data.user;
}

export async function logoutRequest(): Promise<void> {
  await http.post("/auth/logout");
}

export async function meRequest(): Promise<SessionUser> {
  const { data } = await http.get<AuthResponse>("/auth/me");
  return data.user;
}
