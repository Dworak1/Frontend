import { NextRequest, NextResponse } from "next/server";
import ky from "ky";
import { z } from "zod";
import { SESSION_COOKIE_NAME } from "@/lib/utils/cluster";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
const COOKIE_DOMAIN = process.env.SESSION_COOKIE_DOMAIN;

const bodySchema = z.object({
  idToken: z.string().min(1),
  clusterId: z.string().min(1),
  action: z.enum(["login", "signup"]),
  // Optional fields for signup
  name: z.string().optional(),
  occupation: z.string().optional(),
  avatar: z.string().optional(),
  backgroundImage: z.string().optional(),
  location: z.string().optional(),
  interests: z.array(z.string()).optional(),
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
      { success: false, error: { code: "VALIDATION_ERROR", message: "Invalid body", details: parsed.error } },
      { status: 400 },
    );
  }

  const endpoint = parsed.data.action === "signup" ? "mobile-signup" : "mobile-login";

  let upstream: unknown;
  try {
    const { clusterId, ...rest } = parsed.data;
    upstream = await ky
      .post(`${API_URL}/api/v1/auth/${endpoint}`, {
        json: {
          ...rest,
          cluster_id: clusterId,
        },
        timeout: 10_000,
      })
      .json();
  } catch (err) {
    const status =
      err && typeof err === "object" && "response" in err
        ? (err as { response: { status: number } }).response.status
        : 502;
    return NextResponse.json(
      { success: false, error: { code: "UPSTREAM_FAILED", message: "Authentication failed" } },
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

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json({ success: true, data: null });
  }

  try {
    const body = (await ky
      .get(`${API_URL}/api/v1/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 5_000,
      })
      .json()) as any;
    
    if (body.success && body.data) {
      return NextResponse.json({ success: true, data: { user: body.data } });
    }
    return NextResponse.json({ success: true, data: null });
  } catch (err) {
    return NextResponse.json({ success: true, data: null });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true, data: null });
  res.cookies.delete(SESSION_COOKIE_NAME);
  res.cookies.delete(`${SESSION_COOKIE_NAME}_pub`);
  return res;
}
