import { type NextRequest, NextResponse } from "next/server";
import { getSessionToken } from "@/lib/auth/session";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string, commentId: string }> }) {
  const token = await getSessionToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  
  try {
    const { id, commentId } = await params;
    const url = `${API_URL}/api/v1/articles/${id}/comments/${commentId}`;
    const upstream = await fetch(url, {
      method: "DELETE",
      headers,
    });

    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch (err) {
    console.error("DELETE /api/articles/[id]/comments/[commentId] error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
