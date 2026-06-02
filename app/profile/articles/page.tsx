import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { serverApi } from "@/lib/api/client";
import { getMyArticles } from "@/lib/api/articles";
import { listCategories } from "@/lib/api/categories";
import { ArticlesClient } from "./ArticlesClient";
import type { Metadata } from "next";
import type { Article, Category } from "@/lib/types/api";

export const metadata: Metadata = {
  title: "Your Articles",
  description: "View and manage the articles you have published",
};

export default async function ArticlesPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  let articles: Article[] = [];
  let categories: Category[] = [];

  try {
    const api = await serverApi();
    // Run fetches concurrently for high performance
    const [articlesRes, categoriesRes] = await Promise.all([
      getMyArticles(api),
      listCategories(api).catch(() => [] as Category[]),
    ]);
    articles = articlesRes;
    categories = categoriesRes;
  } catch (err) {
    console.error("Failed to pre-fetch articles data on server:", err);
  }

  return (
    <ArticlesClient 
      user={user} 
      initialArticles={articles} 
      categories={categories} 
    />
  );
}
