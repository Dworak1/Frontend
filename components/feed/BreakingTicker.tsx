import Link from "next/link";
import type { Article } from "@/lib/types/api";

function pickTitle(article: Article) {
  return (
    article.translations.en?.title ??
    article.translations[article.originalLang]?.title ??
    "Untitled"
  );
}

export function BreakingTicker({ items }: { items: Article[] }) {
  if (items.length === 0) return null;

  // Duplicate so the marquee loops seamlessly.
  const loop = [...items, ...items];

  return (
    <div className="border-b border-red-200 bg-red-600 text-white">
      <div className="container-wide flex h-10 items-center gap-3 overflow-hidden">
        <span className="shrink-0 rounded bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-600">
          Breaking
        </span>
        <div className="relative flex-1 overflow-hidden">
          <div className="flex animate-marquee gap-8 whitespace-nowrap text-sm font-medium">
            {loop.map((item, i) => (
              <Link
                key={`${item.id}-${i}`}
                href={`/article/${item.id}`}
                className="hover:underline"
              >
                {pickTitle(item)}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
