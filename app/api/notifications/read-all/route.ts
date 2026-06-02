import { type NextRequest, NextResponse } from "next/server";
import { getSessionToken } from "@/lib/auth/session";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export async function PATCH(req: NextRequest) {
  const token = await getSessionToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const url = `${API_URL}/api/v1/notifications/read-all`;
    const upstream = await fetch(url, {
      method: "PATCH",
      headers,
    });

    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch (err) {
    console.error("PATCH /api/notifications/read-all error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
