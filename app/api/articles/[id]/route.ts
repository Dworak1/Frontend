import { type NextRequest, NextResponse } from "next/server";
import { getSessionToken } from "@/lib/auth/session";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const token = await getSessionToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const upstream = await fetch(`${API_URL}/api/v1/articles/${params.id}`, {
      method: "GET",
      headers,
    });

    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch (err) {
    console.error(`GET /api/articles/${params.id} error:`, err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
