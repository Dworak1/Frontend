import Image from "next/image";
import Link from "next/link";
import type { Article } from "@/lib/types/api";
import { formatRelative, formatNumber } from "@/lib/utils/format";
import { BreakingBadge } from "./BreakingBadge";

function pickEnglish(article: Article) {
  return (
    article.translations.en ??
    article.translations[article.originalLang] ??
    Object.values(article.translations)[0]
  );
}

export function ArticleCard({ article }: { article: Article }) {
  const tr = pickEnglish(article);
  const cover = article.coverImage || article.media[0];

  if (!tr) return null;

  return (
    <Link
      href={`/article/${article.id}`}
      className="group block overflow-hidden rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1C1C1C] transition hover:border-brand-300 hover:shadow-md transition-colors"
    >
      {cover && (!("type" in cover) || (cover as any).type === "image") && (
        <div className="relative aspect-[16/9] w-full bg-slate-100 dark:bg-[#121212]">
          <Image
            src={cover.url}
            alt={tr.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
          {article.isBreakingNews && (
            <div className="absolute left-3 top-3">
              <BreakingBadge />
            </div>
          )}
        </div>
      )}
      <div className="space-y-2 p-4">
        {!cover && article.isBreakingNews && <BreakingBadge />}
        <h2 className="headline text-lg font-bold leading-snug text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">
          {tr.title}
        </h2>
        {tr.brief && (
          <p className="line-clamp-2 text-sm text-slate-600 dark:text-gray-400 transition-colors">{tr.brief}</p>
        )}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-gray-500">
          <span>{formatRelative(article.createdAt)}</span>
          <span>{formatNumber(article.viewCount)} views</span>
        </div>
      </div>
    </Link>
  );
}
