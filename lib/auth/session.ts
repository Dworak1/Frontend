import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "@/lib/utils/cluster";
import type { User } from "@/lib/types/api";
import { unwrap } from "@/lib/api/client";
import ky from "ky";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export async function getSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE_NAME)?.value ?? null;
}

export async function getCurrentUser(): Promise<User | null> {
  const token = await getSessionToken();
  if (!token) return null;
  try {
    return await unwrap<User>(
      ky.get(`${API_URL}/api/v1/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 5_000,
      }),
    );
  } catch {
    return null;
  }
}

type JwtPayload = {
  user_id: string;
  role: "master_admin" | "moderator" | "contributor";
  cluster_id: string;
  iat?: number;
  exp?: number;
};

/** Decodes a JWT without verifying signature. Use only for non-security UX hints. */
export function decodeJwt(token: string): JwtPayload | null {
  try {
    const [, payload] = token.split(".");
    if (!payload) return null;
    const decoded = Buffer.from(payload, "base64url").toString("utf-8");
    return JSON.parse(decoded) as JwtPayload;
  } catch {
    return null;
  }
}
