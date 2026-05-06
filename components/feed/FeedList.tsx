"use client";

import { useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import type { FeedResponse } from "@/lib/types/api";
import { browserApi } from "@/lib/api/client";
import { getFeed } from "@/lib/api/feed";
import { isAd } from "@/lib/types/api";
import { ArticleCard } from "@/components/article/ArticleCard";
import { AdCard } from "./AdCard";

export function FeedList({ initial }: { initial: FeedResponse }) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  const query = useInfiniteQuery({
    queryKey: ["feed", "en"],
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) =>
      getFeed(browserApi(), { cursor: pageParam, lang: "en" }),
    getNextPageParam: (last) => (last.hasMore ? last.nextCursor : undefined),
    initialData: { pages: [initial], pageParams: [null] },
  });

  useEffect(() => {
    if (!sentinelRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && query.hasNextPage && !query.isFetchingNextPage) {
          query.fetchNextPage();
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [query]);

  const items = query.data?.pages.flatMap((p) => p.data) ?? [];

  if (items.length === 0) {
    return (
      <p className="container-narrow py-12 text-center text-slate-500">
        No articles yet.
      </p>
    );
  }

  return (
    <div className="container-wide py-6">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) =>
          isAd(item) ? (
            <AdCard key={`ad-${item.id}`} ad={item} />
          ) : (
            <ArticleCard key={item.id} article={item} />
          ),
        )}
      </div>
      <div ref={sentinelRef} className="h-10" />
      {query.isFetchingNextPage && (
        <p className="py-4 text-center text-sm text-slate-500">Loading...</p>
      )}
      {!query.hasNextPage && items.length > 0 && (
        <p className="py-6 text-center text-xs text-slate-400">·</p>
      )}
    </div>
  );
}
