import type { KyInstance } from "ky";
import { unwrap } from "./client";

export async function reactToArticle(
  api: KyInstance,
  articleId: string,
  type: "like" | "dislike",
): Promise<{ likeCount: number; dislikeCount: number }> {
  return unwrap(api.post(`articles/${articleId}/reactions`, { json: { type } }));
}
