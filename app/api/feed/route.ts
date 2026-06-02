import { type NextRequest, NextResponse } from "next/server";
import { getSessionToken } from "@/lib/auth/session";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export async function GET(req: NextRequest) {
  const token = await getSessionToken();
  const headers: Record<string, string> = {
    "x-cluster-id": "tmn_cluster_id",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const searchParams = req.nextUrl.searchParams.toString();
    const url = `${API_URL}/api/v1/feed${searchParams ? `?${searchParams}` : ""}`;
    const upstream = await fetch(url, {
      method: "GET",
      headers,
    });

    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch (err) {
    console.error("GET /api/feed error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
