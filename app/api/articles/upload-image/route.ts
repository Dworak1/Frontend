import { NextRequest, NextResponse } from "next/server";
import { getSessionToken } from "@/lib/auth/session";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export async function POST(req: NextRequest) {
  try {
    const token = await getSessionToken();
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file type
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed." },
        { status: 400 }
      );
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File must be less than 10MB" },
        { status: 400 }
      );
    }

    // Forward to backend with multipart form data
    const backendFormData = new FormData();
    backendFormData.append("file", file);

    const headers: Record<string, string> = {
      "x-cluster-id": "tmn_cluster_id",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const uploadResponse = await fetch(
      `${API_URL}/api/v1/articles/upload-image`,
      {
        method: "POST",
        body: backendFormData,
        headers,
      }
    );

    if (!uploadResponse.ok) {
      const error = await uploadResponse.json();
      throw new Error(error.error || "Failed to upload image");
    }

    const data = await uploadResponse.json();
    return NextResponse.json(data);
  } catch (err: any) {
    console.error("Image upload error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to upload image" },
      { status: 500 }
    );
  }
}
