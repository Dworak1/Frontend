import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { serverApi } from "@/lib/api/client";
import { listLocations, listCategories } from "@/lib/api/categories";
import type { LocationItem, Category } from "@/lib/types/api";
import { PostForm } from "./PostForm";

export default async function PostPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let locations: LocationItem[] = [];
  let categories: Category[] = [];
  try {
    const api = await serverApi();
    locations = await listLocations(api);
    categories = await listCategories(api);
  } catch (err) {
    console.error("Failed to load locations/categories:", err);
    locations = [];
    categories = [];
  }

  return (
    <div className="min-h-screen py-10 md:py-16 px-4 relative overflow-hidden bg-slate-50/20 dark:bg-black/30 transition-colors">
      {/* Premium background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
      
      {/* Decorative ambient backdrop blobs */}
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-purple-500/5 dark:bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[350px] h-[350px] bg-[var(--red)]/5 dark:bg-[var(--red)]/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="relative z-10">
        <PostForm locations={locations} categories={categories} />
      </div>
    </div>
  );
}
