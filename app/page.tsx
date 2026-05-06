import { serverApi } from "@/lib/api/client";
import { getFeed } from "@/lib/api/feed";
import { FeedList } from "@/components/feed/FeedList";
import { BreakingTicker } from "@/components/feed/BreakingTicker";
import type { FeedResponse } from "@/lib/types/api";

export const revalidate = 60;

export default async function HomePage() {
  let initial: FeedResponse;
  try {
    const api = await serverApi();
    initial = await getFeed(api, { lang: "en", limit: 20 });
  } catch {
    initial = { data: [], breakingNews: [], nextCursor: null, hasMore: false };
  }

  return (
    <>
      <BreakingTicker items={initial.breakingNews} />
      <FeedList initial={initial} />
    </>
  );
}
