import { serverApi } from "@/lib/api/client";
import { searchArticles } from "@/lib/api/search";
import { ArticleCard } from "@/components/article/ArticleCard";
import type { Article } from "@/lib/types/api";
import { SearchInput } from "./SearchInput";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  let results: Article[] = [];
  if (q && q.trim().length >= 2) {
    try {
      const api = await serverApi();
      results = await searchArticles(api, { q: q.trim(), lang: "en" });
    } catch {
      results = [];
    }
  }

  return (
    <div className="container-wide py-6">
      <h1 className="headline mb-4 text-3xl font-bold">Search</h1>
      <SearchInput initialValue={q ?? ""} />
      {q && (
        <div className="mt-6">
          {results.length === 0 ? (
            <p className="text-slate-500">No results for "{q}"</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
