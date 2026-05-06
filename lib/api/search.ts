import type { KyInstance } from "ky";
import type { Article, Lang } from "@/lib/types/api";
import { unwrap } from "./client";

export async function searchArticles(
  api: KyInstance,
  params: { q: string; lang: Lang; limit?: number },
): Promise<Article[]> {
  const search: Record<string, string> = { q: params.q, lang: params.lang };
  if (params.limit) search.limit = String(params.limit);
  return unwrap<Article[]>(api.get("search", { searchParams: search }));
}
