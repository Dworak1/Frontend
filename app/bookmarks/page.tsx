'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { ArticleRow } from '@/components/article/ArticleComponents';
import { MobileFeedCard } from '@/components/article/MobileFeedCard';
import { ARTICLES as AR, SOURCES } from '@/lib/mock-data';
import { formatRelative } from '@/lib/utils/format';

const SavedListCard = ({ article, onOpen }: { article: any, onOpen: (a: any) => void }) => {
  const source = SOURCES[article.src] || { name: article.src, letter: '?', bg: '#000' };

  const displayName = (article.original?.author?.role === 'contributor' && article.original?.author?.name)
    ? article.original.author.name
    : source.name;

  const displayLetter = (article.original?.author?.role === 'contributor' && article.original?.author?.name)
    ? article.original.author.name[0].toUpperCase()
    : source.letter;

  return (
    <div 
      onClick={() => onOpen(article)}
      className="flex flex-row gap-4 px-4 py-3.5 items-start active:bg-gray-50 dark:active:bg-[#1A1C1C] transition-colors border-b border-[#F0F0F0] dark:border-white/5"
    >
      {/* Left: Thumbnail */}
      <div className="w-[110px] h-[110px] shrink-0 rounded-[14px] overflow-hidden bg-gray-100 shadow-sm">
        <img src={article.cover} className="w-full h-full object-cover" alt="" />
      </div>

      {/* Right: Content */}
      <div className="flex-1 flex flex-col pt-0.5 min-w-0 relative h-[110px]">
        {/* Source row */}
        <div className="flex items-center gap-2 mb-1.5">
          <div 
            className="w-[18px] h-[18px] rounded-full flex items-center justify-center text-white text-[9px] font-bold overflow-hidden"
            style={{ backgroundColor: source.bg }}
          >
            {displayName === 'applefans.com' ? <Icon name="apple" size={10} color="white" /> : displayLetter}
          </div>
          <span className="text-[11px] font-medium text-black dark:text-gray-300 truncate max-w-[140px] transition-colors">
            {displayName}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-[14px] font-bold leading-[1.3] text-black dark:text-white line-clamp-3 mb-2 epilogue transition-colors">
          {article.title}
        </h3>

        {/* Bottom meta */}
        <div className="mt-auto">
          <span className="text-[10px] text-[#8e8e8e] font-normal">
            {article.time.split(' •')[0]} • by {article.author || 'TMN News'}
          </span>
        </div>

        {/* Bookmark Icon - Top Right */}
        <div className="absolute top-0 right-0 mt-0.5 mr-0.5">
          <Icon name="bookmark-check" size={16} color="#DB0D14" />
        </div>
      </div>
    </div>
  );
};

export default function SavedPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const viewMode = searchParams?.get('view') || 'list';
  const [savedArticles, setSavedArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const open = (a: any) => router.push(`/article/${a.id}`);

  React.useEffect(() => {
    async function loadBookmarks() {
      try {
        const res = await fetch('/api/bookmarks');
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        if (!res.ok) throw new Error('Failed to load bookmarks');
        const body = await res.json();
        
        const rawBookmarks = body.data || [];
        const mapped = rawBookmarks.map((item: any, index: number) => {
          const art = item.article;
          if (!art) return null;
          const tr = art.translations?.en || art.translations?.mr || art.translations?.hi || Object.values(art.translations || {})[0] || {};
          return {
            id: art.id,
            src: 'tmn',
            cover: art.coverImage?.url || art.media?.[0]?.url || 'https://images.unsplash.com/photo-1555848962-6e79363ec58f',
            title: tr.title || 'Untitled Story',
            excerpt: tr.brief || 'Read the full story on TMN News...',
            body: tr.body || '',
            time: formatRelative(art.approvedAt || art.createdAt),
            author: art.author?.name || 'Staff Writer',
            tag: art.tags?.[0] || 'SAVED',
            cat: 'General',
            likes: String(art.likeCount || 0),
            comments: art.commentCount || 0,
            original: art
          };
        }).filter(Boolean);

        setSavedArticles(mapped);
      } catch (err: any) {
        setError(err.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    }
    loadBookmarks();
  }, [router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-3 min-h-screen bg-white dark:bg-black">
        <div className="w-10 h-10 rounded-full border-4 border-[#E31B23]/25 border-t-[#E31B23] animate-spin" />
        <span className="text-[13px] text-gray-500 font-medium">Loading saved articles…</span>
      </div>
    );
  }

  return (
    <>
      {/* Mobile View (< 768px) */}
      <div className="block md:hidden w-full bg-white dark:bg-black min-h-screen transition-colors duration-300">
        
        {/* Content Area */}
        <div className="mt-2 relative min-h-[400px]">
          {!savedArticles.length ? (
            <div className="py-20 text-center text-[var(--muted)] px-8">
              <Icon name="bookmark" size={48} color="#ddd" className="mx-auto mb-4" />
              <div className="text-[16px] font-bold text-black dark:text-white transition-colors">No saves yet</div>
              <div className="mt-2 text-[14px] dark:text-gray-400 transition-colors">Tap the bookmark icon on any article to save it for later.</div>
            </div>
          ) : (
            <div className="transition-opacity duration-300 ease-in-out">
              {viewMode === 'list' ? (
                /* List View */
                <div className="flex flex-col pb-24 animate-in fade-in duration-500">
                  {savedArticles.map(a => (
                    <SavedListCard key={a.id} article={a} onOpen={open} />
                  ))}
                </div>
              ) : (
                // Feed View (Edge-to-Edge)
                <div className="flex flex-col gap-0 pb-24 animate-in fade-in duration-500">
                  {savedArticles.map(a => (
                    <div key={a.id} className="border-b-[8px] border-gray-100 dark:border-[#111] last:border-b-0 transition-colors duration-300">
                      <MobileFeedCard article={a} onOpen={open} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Desktop View (>= 768px) */}
      <div className="hidden md:block fade-in pt-4 md:pt-6 px-4 md:px-14 max-w-[1280px] mx-auto pb-10">
        <div className="flex items-start justify-between mb-[18px]">
          <div>
            <div className="epilogue font-semibold text-[26px]">Saved</div>
            <div className="text-[12px] text-[var(--muted)] mt-1">Articles you've bookmarked for later</div>
          </div>
          <div className="flex items-center gap-2.5 py-2 px-3.5 bg-[#ECECEC]/50 rounded-[14px]">
            <div className="text-[22px]">🌤️</div>
            <div>
              <div className="text-[10.5px] text-black/55 font-medium">Maharashtra</div>
              <div className="text-[17px] font-bold leading-none">
                32°C <span className="text-black/45 text-[14px] font-medium ml-1">27°C</span>
              </div>
            </div>
          </div>
        </div>

        {!savedArticles.length ? (
          <div className="py-20 text-center text-[var(--muted)]">
            <Icon name="bookmark" size={36} color="#ddd" className="mx-auto" />
            <div className="mt-3 text-[14px]">Nothing saved yet — tap the bookmark on any story to see it here.</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {savedArticles.map(a => (
              <ArticleRow key={a.id} article={a} onOpen={open} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
