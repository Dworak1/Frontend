import type { KyInstance } from "ky";
import type { Lang } from "@/lib/types/api";
import type { FeedResponse } from "@/lib/types/api";
import { unwrapRaw } from "./client";

export async function getFeed(
  api: KyInstance,
  params: { cursor?: string | null; limit?: number; lang: Lang },
): Promise<FeedResponse> {
  const search: Record<string, string> = { lang: params.lang };
  if (params.cursor) search.cursor = params.cursor;
  if (params.limit) search.limit = String(params.limit);

  const raw = await unwrapRaw<{
    success: true;
    data: FeedResponse["data"];
    breakingNews?: FeedResponse["breakingNews"];
    nextCursor?: string | null;
    hasMore?: boolean;
  }>(api.get("feed", { searchParams: search }));

  return {
    data: raw.data,
    breakingNews: raw.breakingNews ?? [],
    nextCursor: raw.nextCursor ?? null,
    hasMore: raw.hasMore ?? false,
  };
}
