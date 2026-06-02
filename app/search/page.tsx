import { serverApi } from "@/lib/api/client";
import { searchArticles } from "@/lib/api/search";
import { ArticleCard } from "@/components/article/ArticleCard";
import type { Article } from "@/lib/types/api";
import { SearchInput } from "./SearchInput";
import { MobileSearchView } from "./MobileSearchView";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  let results: Article[] = [];
  let topStories: any[] = [];
  
  if (q && q.trim().length >= 2) {
    try {
      const api = await serverApi();
      results = await searchArticles(api, { q: q.trim(), lang: "en" });
    } catch {
      results = [];
    }
  } else {
    try {
      const res = await fetch('http://localhost:3000/api/v1/feed');
      const body = await res.json();
      topStories = (body.data || []).filter((x: any) => x._type !== 'ad').map((art: any) => {
        const tr = art.translations?.en || Object.values(art.translations || {})[0] || {};
        return {
          id: art.id,
          src: 'timesofindia',
          cover: art.media?.[0]?.url || 'https://images.unsplash.com/photo-1555848962-6e79363ec58f',
          title: tr.title || 'Untitled',
          excerpt: tr.brief || '',
          time: '1 hour ago • by Editor',
        };
      });
    } catch (err) {
      console.error('Failed to fetch feed for search page:', err);
    }
  }

  return (
    <>
      {/* Mobile-Only Search UI (Match Figma exactly) */}
      <div className="md:hidden">
        <MobileSearchView results={results} q={q} topStories={topStories} />
      </div>

      {/* Desktop Search UI (Untouched structure) */}
      <div className="hidden md:block fade-in pt-4 md:pt-6 px-4 md:px-14 max-w-[1280px] mx-auto pb-10">
        <h1 className="epilogue font-extrabold text-[34px] mb-6 text-[#1a1c1c] dark:text-white transition-colors">Search</h1>
        
        {/* Secondary search bar for desktop results */}
        <div className="hidden md:block mb-8">
          <SearchInput initialValue={q ?? ""} />
        </div>

        {q && (
          <div className="mt-6">
            {results.length === 0 ? (
              <p className="text-slate-500 dark:text-gray-400">No results for "{q}"</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((a) => (
                  <ArticleCard key={a.id} article={a} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
