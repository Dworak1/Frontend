"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { browserApi } from "@/lib/api/client";
import { reactToArticle } from "@/lib/api/reactions";
import { addBookmark, removeBookmark } from "@/lib/api/bookmarks";
import { cn } from "@/lib/utils/cn";

type Props = {
  articleId: string;
  initialLikes: number;
  initialDislikes: number;
  initialBookmarked?: boolean;
};

export function ArticleActions({
  articleId,
  initialLikes,
  initialDislikes,
  initialBookmarked = false,
}: Props) {
  const [likes, setLikes] = useState(initialLikes);
  const [dislikes, setDislikes] = useState(initialDislikes);
  const [reaction, setReaction] = useState<"like" | "dislike" | null>(null);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);

  const reactMut = useMutation({
    mutationFn: (type: "like" | "dislike") =>
      reactToArticle(browserApi(), articleId, type),
    onMutate: (type) => {
      const prev = reaction;
      setReaction(type);
      if (type === "like") {
        setLikes((n) => n + (prev === "like" ? 0 : 1));
        if (prev === "dislike") setDislikes((n) => Math.max(0, n - 1));
      } else {
        setDislikes((n) => n + (prev === "dislike" ? 0 : 1));
        if (prev === "like") setLikes((n) => Math.max(0, n - 1));
      }
    },
    onSuccess: (data) => {
      setLikes(data.likeCount);
      setDislikes(data.dislikeCount);
    },
  });

  const bookmarkMut = useMutation({
    mutationFn: async () => {
      const api = browserApi();
      if (bookmarked) await removeBookmark(api, articleId);
      else await addBookmark(api, articleId);
      return !bookmarked;
    },
    onMutate: () => setBookmarked((v) => !v),
    onError: () => setBookmarked((v) => !v),
  });

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => reactMut.mutate("like")}
        className={cn(
          "flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm transition",
          reaction === "like"
            ? "border-brand-500 bg-brand-50 text-brand-700"
            : "border-slate-200 hover:bg-slate-50",
        )}
        aria-pressed={reaction === "like"}
      >
        <span>👍</span>
        <span>{likes}</span>
      </button>
      <button
        onClick={() => reactMut.mutate("dislike")}
        className={cn(
          "flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm transition",
          reaction === "dislike"
            ? "border-slate-500 bg-slate-100 text-slate-700"
            : "border-slate-200 hover:bg-slate-50",
        )}
        aria-pressed={reaction === "dislike"}
      >
        <span>👎</span>
        <span>{dislikes}</span>
      </button>
      <button
        onClick={() => bookmarkMut.mutate()}
        className={cn(
          "ml-auto flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm transition",
          bookmarked
            ? "border-amber-400 bg-amber-50 text-amber-700"
            : "border-slate-200 hover:bg-slate-50",
        )}
      >
        <span>{bookmarked ? "🔖" : "📑"}</span>
        <span>{bookmarked ? "Saved" : "Save"}</span>
      </button>
    </div>
  );
}
