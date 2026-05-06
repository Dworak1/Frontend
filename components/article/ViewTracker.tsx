"use client";

import { useEffect, useRef } from "react";
import { browserApi } from "@/lib/api/client";
import { trackView } from "@/lib/api/articles";

export function ViewTracker({ articleId }: { articleId: string }) {
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    trackView(browserApi(), articleId).catch(() => {
      // Backend dedupes per-user/24h; firing on every mount is acceptable.
    });
  }, [articleId]);
  return null;
}
