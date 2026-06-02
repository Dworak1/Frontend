'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FeedHero, RelatedSection } from '@/components/article/FeedWidgets';
import { ArticleRow } from '@/components/article/ArticleComponents';
import { formatRelative } from '@/lib/utils/format';

interface DbArticle {
  id: string;
  clusterId: string;
  authorId: string;
  originalLang: string;
  translations: {
    en?: { title: string; subtitle: string; brief: string; body: string };
    mr?: { title: string; subtitle: string; brief: string; body: string };
    hi?: { title: string; subtitle: string; brief: string; body: string };
  };
  media: { url: string; type: string; key: string }[];
  tags: string[];
  status: string;
  likeCount: number;
  viewCount: number;
  createdAt: string;
  approvedAt?: string;
  author?: {
    id: string;
    name: string | null;
    role: string;
    avatar: string | null;
  };
}

export default function ForYouPage() {
  const router = useRouter();
  const [feedArticles, setFeedArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const open = (a: any) => router.push(`/article/${a.id}`);

  useEffect(() => {
    async function fetchFeed() {
      try {
        const res = await fetch('/api/feed');
        if (!res.ok) throw new Error('Failed to load news feed');
        const body = await res.json();
        
        // Map the backend DB articles to the format expected by the frontend
        const rawArticles = (body.data || []).filter((x: any) => x._type !== 'ad') as DbArticle[];
        
        const mapped = rawArticles.map((art, index) => {
          const tr = art.translations.en || art.translations.mr || art.translations.hi || Object.values(art.translations)[0] || {};
          return {
            id: art.id,
            src: 'tmn',
            cover: art.media?.[0]?.url || 'https://images.unsplash.com/photo-1555848962-6e79363ec58f',
            title: tr.title || 'Untitled Story',
            excerpt: tr.brief || 'Read the full story on TMN News...',
            body: tr.body || '',
            time: formatRelative(art.approvedAt || art.createdAt),
            author: art.author?.name || 'Staff Writer',
            tag: art.tags?.[0] || 'FOR YOU',
            cat: index % 3 === 0 ? 'World' : index % 3 === 1 ? 'Sports' : 'Technology',
            likes: String(art.likeCount || 0),
            comments: (art as any).commentCount || 0,
            original: art
          };
        });

        setFeedArticles(mapped);
      } catch (err: any) {
        setError(err.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    }
    fetchFeed();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-3 min-h-screen bg-white dark:bg-black">
        <div className="w-10 h-10 rounded-full border-4 border-[#E31B23]/25 border-t-[#E31B23] animate-spin" />
        <span className="text-[13px] text-gray-500 font-medium">Loading recommendations…</span>
      </div>
    );
  }

  const hero = feedArticles[0];
  const list = feedArticles.slice(1, 15);

  return (
    <div className="fade-in pt-4 md:pt-6 px-4 md:px-14 max-w-[1280px] mx-auto pb-10">
      <div className="mb-3.5">
        <div className="epilogue font-semibold text-2xl">For you</div>
        <div className="text-[11.5px] text-[var(--muted)] mt-1">Recommended based on your interests</div>
      </div>
      
      {hero && <FeedHero article={hero} onOpen={open} />}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {list.map(a => <ArticleRow key={a.id} article={a} onOpen={open} />)}
      </div>
      
      <RelatedSection onOpen={open} articles={feedArticles} />
    </div>
  );
}
