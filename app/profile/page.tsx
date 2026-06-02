import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { serverApi } from "@/lib/api/client";
import { getMyArticles } from "@/lib/api/articles";
import type { Article } from "@/lib/types/api";
import { ProfileClient } from "./ProfileClient";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect("/login");
  }

  let articles: Article[] = [];
  try {
    const api = await serverApi();
    articles = await getMyArticles(api);
  } catch {
    articles = [];
  }

  return (
    <ProfileClient user={user} articlesCount={articles.length} />
  );
}
