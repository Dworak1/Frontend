import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { serverApi } from "@/lib/api/client";
import { getArticle } from "@/lib/api/articles";
import { getCurrentUser } from "@/lib/auth/session";
import type { Article } from "@/lib/types/api";
import { formatDate, formatNumber } from "@/lib/utils/format";
import { ArticleBody } from "@/components/article/ArticleBody";
import { ArticleActions } from "@/components/article/ArticleActions";
import { ViewTracker } from "@/components/article/ViewTracker";
import { BreakingBadge } from "@/components/article/BreakingBadge";
import { CommentThread } from "@/components/comments/CommentThread";

export const revalidate = 300;

function pickEnglish(article: Article) {
  return (
    article.translations.en ??
    article.translations[article.originalLang] ??
    Object.values(article.translations)[0]
  );
}

async function loadArticle(id: string): Promise<Article | null> {
  try {
    const api = await serverApi();
    return await getArticle(api, id, "en");
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const article = await loadArticle(id);
  if (!article) return {};
  const tr = pickEnglish(article);
  if (!tr) return {};

  const cover = article.media.find((m) => m.type === "image")?.url;

  return {
    title: tr.title,
    description: tr.brief,
    openGraph: {
      type: "article",
      title: tr.title,
      description: tr.brief,
      images: cover ? [{ url: cover }] : undefined,
      publishedTime: article.approvedAt ?? article.createdAt,
      locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title: tr.title,
      description: tr.brief,
      images: cover ? [cover] : undefined,
    },
    alternates: {
      canonical: `/article/${article.id}`,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const article = await loadArticle(id);
  if (!article) notFound();
  const tr = pickEnglish(article);
  if (!tr) notFound();

  const user = await getCurrentUser();

  const cover = article.media.find((m) => m.type === "image");
  const publishedAt = article.approvedAt ?? article.createdAt;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: tr.title,
    description: tr.brief,
    image: article.media.filter((m) => m.type === "image").map((m) => m.url),
    datePublished: publishedAt,
    dateModified: article.updatedAt,
    inLanguage: "en",
    author: { "@type": "Person", name: "TMN News contributor" },
    publisher: {
      "@type": "Organization",
      name: "TMN News",
    },
  };

  return (
    <article className="container-narrow py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ViewTracker articleId={article.id} />

      {article.isBreakingNews && (
        <div className="mb-3">
          <BreakingBadge />
        </div>
      )}

      <h1 className="headline text-3xl font-bold leading-tight text-slate-900 md:text-4xl">
        {tr.title}
      </h1>
      {tr.subtitle && (
        <p className="mt-3 text-lg text-slate-600">{tr.subtitle}</p>
      )}

      <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
        <span>{formatDate(publishedAt)}</span>
        <span>·</span>
        <span>{formatNumber(article.viewCount)} views</span>
      </div>

      {cover && (
        <div className="relative mt-6 aspect-[16/9] w-full overflow-hidden rounded-xl bg-slate-100">
          <Image
            src={cover.url}
            alt={tr.title}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 768px"
          />
        </div>
      )}

      <div className="mt-6">
        <ArticleBody html={tr.body} />
      </div>

      <hr className="my-8 border-slate-200" />

      <ArticleActions
        articleId={article.id}
        initialLikes={article.likeCount}
        initialDislikes={article.dislikeCount}
      />

      <hr className="my-8 border-slate-200" />

      <CommentThread articleId={article.id} canComment={Boolean(user)} />
    </article>
  );
}
