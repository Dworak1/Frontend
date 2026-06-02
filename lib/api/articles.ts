import type { KyInstance } from "ky";
import type { Article, Lang } from "@/lib/types/api";
import { unwrap } from "./client";

export async function getArticle(
  api: KyInstance,
  id: string,
  lang?: Lang,
): Promise<Article> {
  const searchParams = lang ? { lang } : undefined;
  return unwrap<Article>(api.get(`articles/${id}`, { searchParams }));
}

export async function getMyArticles(api: KyInstance): Promise<Article[]> {
  return unwrap<Article[]>(api.get("articles/my"));
}

export type ArticleSubmitInput = {
  originalLang: Lang;
  title: string;
  subtitle: string;
  brief: string;
  body: string;
  categoryId: string;
  locationId?: string | null;
  coverImage?: { url: string; key: string };
  media?: { url: string; type: "image" | "video"; key: string }[];
  tags?: string[];
  whatsappShare?: boolean;
  isBreakingNews?: boolean;
  breakingNewsDuration?: number;
};

export async function submitArticle(
  api: KyInstance,
  input: ArticleSubmitInput,
): Promise<Article> {
  return unwrap<Article>(api.post("articles", { json: input }));
}

export async function resubmitArticle(
  api: KyInstance,
  id: string,
  input: ArticleSubmitInput,
): Promise<Article> {
  return unwrap<Article>(api.patch(`articles/${id}/resubmit`, { json: input }));
}

export async function trackView(api: KyInstance, articleId: string): Promise<void> {
  await api.post(`articles/${articleId}/views`).json();
}
