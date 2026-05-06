import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { serverApi } from "@/lib/api/client";
import { getMyArticles } from "@/lib/api/articles";
import type { Article } from "@/lib/types/api";
import { ArticleCard } from "@/components/article/ArticleCard";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let articles: Article[] = [];
  try {
    const api = await serverApi();
    articles = await getMyArticles(api);
  } catch {
    articles = [];
  }

  const grouped = {
    pending: articles.filter((a) => a.status === "pending"),
    approved: articles.filter((a) => a.status === "approved"),
    rejected: articles.filter((a) => a.status === "rejected"),
  };

  return (
    <div className="container-wide py-6">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="headline text-3xl font-bold">{user.name ?? user.phone}</h1>
          <p className="text-sm text-slate-500">
            {user.followersCount} followers · {user.followingCount} following
          </p>
        </div>
        <Link
          href="/post"
          className="rounded-full bg-brand-500 px-4 py-2 text-sm font-medium text-white"
        >
          Post
        </Link>
      </header>

      <Section title="Pending review" articles={grouped.pending} />
      <Section title="Approved" articles={grouped.approved} />
      <Section title="Rejected" articles={grouped.rejected} showReason />
    </div>
  );
}

function Section({
  title,
  articles,
  showReason,
}: {
  title: string;
  articles: Article[];
  showReason?: boolean;
}) {
  if (articles.length === 0) return null;
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-semibold">
        {title} <span className="text-sm text-slate-400">({articles.length})</span>
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((a) => (
          <div key={a.id} className="space-y-2">
            <ArticleCard article={a} />
            {showReason && a.rejectionReason && (
              <p className="rounded-lg bg-red-50 p-2 text-xs text-red-700">
                {a.rejectionReason}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
