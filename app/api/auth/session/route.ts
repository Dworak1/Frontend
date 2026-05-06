import { NextRequest, NextResponse } from "next/server";
import ky from "ky";
import { z } from "zod";
import { SESSION_COOKIE_NAME } from "@/lib/utils/cluster";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const COOKIE_DOMAIN = process.env.SESSION_COOKIE_DOMAIN;

const bodySchema = z.object({
  idToken: z.string().min(1),
  clusterId: z.string().min(1),
});

const responseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    token: z.string(),
    user: z.record(z.unknown()),
  }),
});

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Invalid body" } },
      { status: 400 },
    );
  }

  let upstream: unknown;
  try {
    upstream = await ky
      .post(`${API_URL}/api/v1/auth/client/login`, { json: parsed.data, timeout: 10_000 })
      .json();
  } catch (err) {
    const status =
      err && typeof err === "object" && "response" in err
        ? (err as { response: { status: number } }).response.status
        : 502;
    return NextResponse.json(
      { success: false, error: { code: "UPSTREAM_FAILED", message: "Login failed" } },
      { status },
    );
  }

  const upstreamParsed = responseSchema.safeParse(upstream);
  if (!upstreamParsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "BAD_UPSTREAM", message: "Unexpected response" } },
      { status: 502 },
    );
  }

  const { token, user } = upstreamParsed.data.data;

  const res = NextResponse.json({ success: true, data: { user } });
  const isProd = process.env.NODE_ENV === "production";
  const thirtyDays = 60 * 60 * 24 * 30;

  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: thirtyDays,
    ...(COOKIE_DOMAIN ? { domain: COOKIE_DOMAIN } : {}),
  });

  // Mirror cookie (non-httpOnly) so the browser API client can attach the
  // bearer token without a server roundtrip. JS XSS risk is mitigated by CSP +
  // not storing PII in this cookie — only the same JWT.
  res.cookies.set(`${SESSION_COOKIE_NAME}_pub`, token, {
    httpOnly: false,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: thirtyDays,
    ...(COOKIE_DOMAIN ? { domain: COOKIE_DOMAIN } : {}),
  });

  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ success: true, data: null });
  res.cookies.delete(SESSION_COOKIE_NAME);
  res.cookies.delete(`${SESSION_COOKIE_NAME}_pub`);
  return res;
}
