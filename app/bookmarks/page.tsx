import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { serverApi } from "@/lib/api/client";
import { listBookmarks } from "@/lib/api/bookmarks";
import { ArticleCard } from "@/components/article/ArticleCard";
import type { Article } from "@/lib/types/api";

export default async function BookmarksPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let articles: Article[] = [];
  try {
    const api = await serverApi();
    articles = await listBookmarks(api);
  } catch {
    articles = [];
  }

  return (
    <div className="container-wide py-6">
      <h1 className="headline mb-6 text-3xl font-bold">Bookmarks</h1>
      {articles.length === 0 ? (
        <p className="text-slate-500">No bookmarks yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <ArticleCard key={a.id} article={a} />
          ))}
        </div>
      )}
    </div>
  );
}
