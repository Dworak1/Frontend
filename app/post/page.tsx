import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { serverApi } from "@/lib/api/client";
import { listLocations } from "@/lib/api/categories";
import type { LocationItem } from "@/lib/types/api";
import { PostForm } from "./PostForm";

export default async function PostPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let locations: LocationItem[] = [];
  try {
    const api = await serverApi();
    locations = await listLocations(api);
  } catch {
    locations = [];
  }

  return (
    <div className="container-narrow py-6">
      <h1 className="headline mb-6 text-3xl font-bold">Post a news story</h1>
      <PostForm locations={locations} />
    </div>
  );
}
