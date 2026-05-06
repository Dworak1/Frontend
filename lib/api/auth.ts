import type { KyInstance } from "ky";
import type { User } from "@/lib/types/api";
import { unwrap } from "./client";

export type LoginResponse = {
  token: string;
  user: User;
};

export async function clientLogin(
  api: KyInstance,
  body: { idToken: string; clusterId: string },
): Promise<LoginResponse> {
  return unwrap<LoginResponse>(api.post("auth/client/login", { json: body }));
}

export async function getMe(api: KyInstance): Promise<User> {
  return unwrap<User>(api.get("users/me"));
}
