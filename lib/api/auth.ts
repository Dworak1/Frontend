import type { KyInstance } from "ky";
import type { User } from "@/lib/types/api";
import { unwrap } from "./client";

export type LoginResponse = {
  token: string;
  user: User;
};

export async function clientLogin(
  api: KyInstance,
  body: { idToken: string; clusterId: string; action: 'login' | 'signup'; name?: string; occupation?: string; avatar?: string; backgroundImage?: string; location?: string; interests?: string[] },
): Promise<LoginResponse> {
  // Hit the Next.js API route to set the HTTP-only cookie
  return unwrap<LoginResponse>(api.post("auth/session", { 
    json: body,
    prefixUrl: "/api"
  }));
}

export async function clientCheckPhone(
  api: KyInstance,
  body: { phone: string; cluster_id: string }
): Promise<{ exists: boolean }> {
  // Hit the backend directly using the api instance's default prefixUrl (http://localhost:3000/api/v1)
  return unwrap<{ exists: boolean }>(api.post("auth/check-phone", { 
    json: body 
  }));
}

export async function getMe(api: KyInstance): Promise<User> {
  return unwrap<User>(api.get("users/me"));
}
