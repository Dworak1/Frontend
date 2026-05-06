import type { KyInstance } from "ky";
import type { Article } from "@/lib/types/api";
import { unwrap } from "./client";

export async function listBookmarks(api: KyInstance): Promise<Article[]> {
  return unwrap<Article[]>(api.get("bookmarks"));
}

export async function addBookmark(api: KyInstance, articleId: string): Promise<void> {
  await api.post(`bookmarks/${articleId}`).json();
}

export async function removeBookmark(api: KyInstance, articleId: string): Promise<void> {
  await api.delete(`bookmarks/${articleId}`).json();
}
