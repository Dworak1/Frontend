'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { FeedHero, RelatedSection } from '@/components/article/FeedWidgets';
import { ArticleRow } from '@/components/article/ArticleComponents';
import { formatRelative } from '@/lib/utils/format';

interface DbArticle {
  id: string;
  clusterId: string;
  authorId: string;
  categoryId: string;
  originalLang: string;
  translations: {
    en?: { title: string; subtitle: string; brief: string; body: string };
  };
  coverImage?: { url: string; key: string };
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

export default function CategoryPage() {
  const router = useRouter();
  const params = useParams();
  const catParam = params.cat as string;

  // Convert slug back to title case
  const cat = catParam ? catParam.charAt(0).toUpperCase() + catParam.slice(1).replace(/-/g, ' ') : 'Politics';

  const [feedArticles, setFeedArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchFeed() {
      try {
        // First, get all categories to find the matching categoryId
        const catRes = await fetch('/api/categories');
        const catBody = catRes.ok ? await catRes.json() : { data: [] };
        const categories = Array.isArray(catBody.data) ? catBody.data : [];

        let rawArticles: DbArticle[] = [];

        if (catParam === 'top-stories' || catParam === 'most-recent') {
          const res = await fetch('/api/feed');
          if (!res.ok) throw new Error('Failed to load feed');
          const body = await res.json();
          rawArticles = (body.data || []).filter((x: any) => x._type !== 'ad') as DbArticle[];

          if (catParam === 'most-recent') {
            rawArticles.sort((a, b) => {
              const dateA = new Date(a.approvedAt || a.createdAt).getTime();
              const dateB = new Date(b.approvedAt || b.createdAt).getTime();
              return dateB - dateA;
            });
          }
        } else {
          const searchCatName = catParam === 'local-stories' ? 'local' : cat;
          const matchedCat = categories.find((c: any) =>
            c.nameEn?.toLowerCase() === searchCatName.toLowerCase() ||
            c.nameEn?.toLowerCase() === 'local news'
          );

          if (!matchedCat) {
            setFeedArticles([]);
            setLoading(false);
            return;
          }

          const res = await fetch(`/api/feed?categoryId=${matchedCat.id}`);
          if (!res.ok) throw new Error('Failed to load category feed');
          const body = await res.json();
          rawArticles = (body.data || []).filter((x: any) => x._type !== 'ad') as DbArticle[];
        }

        const mapped = rawArticles.map((art, index) => {
          const tr = art.translations.en || Object.values(art.translations)[0] || {};
          const artCat = categories.find((c: any) => c.id === art.categoryId);
          const artCatName = artCat ? artCat.nameEn : 'General';
          return {
            id: art.id,
            src: 'tmn',
            cover: art.coverImage?.url || art.media?.[0]?.url || 'https://images.unsplash.com/photo-1555848962-6e79363ec58f',
            title: tr.title || 'Untitled Story',
            excerpt: tr.brief || 'Read the full story on TMN News...',
            body: tr.body || '',
            time: formatRelative(art.approvedAt || art.createdAt),
            author: art.author?.name || 'Staff Writer',
            tag: art.tags?.[0] || 'TRENDING',
            cat: artCatName,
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
  }, [catParam]);

  const open = (a: any) => router.push(`/article/${a.id}`);
  
  const list = feedArticles;
  const hero = list[0] || {
    id: 'placeholder',
    src: 'timesofindia',
    cover: 'https://images.unsplash.com/photo-1555848962-6e79363ec58f',
    title: `Loading stories under ${cat}...`,
    excerpt: '',
    body: '',
    time: '',
    likes: '0',
    comments: 0
  };
  const rest = list.slice(1, 13);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-3 min-h-screen bg-white dark:bg-black">
        <div className="w-8 h-8 rounded-full border-4 border-[#E31B23]/25 border-t-[#E31B23] animate-spin" />
        <span className="text-[12px] text-gray-500">Loading category feed…</span>
      </div>
    );
  }

  return (
    <div className="fade-in pt-4 md:pt-6 px-4 md:px-14 max-w-[1280px] mx-auto pb-10">
      <button 
        onClick={() => router.push('/')} 
        className="flex items-center gap-2 text-[var(--red)] font-bold text-[14px] mb-2 hover:opacity-80 transition-opacity"
      >
        <Icon name="arrow-left" size={16} color="var(--red)" /> Home &gt; Category ({cat})
      </button>
      
      <div className="mb-[18px]">
        <div className="epilogue font-semibold text-[26px]">{cat}</div>
        <div className="text-[11.5px] text-[var(--muted)] mt-1">Recommended based on your interests</div>
      </div>
      
      {list.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center text-slate-500 bg-slate-50/50 dark:bg-zinc-900/30 border border-slate-100 dark:border-white/5 rounded-2xl p-8 mt-6">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center mb-3">
            <Icon name="bell" size={24} className="text-slate-400" />
          </div>
          <h3 className="font-bold text-[16px] text-[#1a1c1c] dark:text-white mb-1">No stories yet</h3>
          <p className="text-[13px] text-[var(--muted)]">There are no articles published under Category {cat} at the moment. Check back soon!</p>
        </div>
      ) : (
        <>
          <FeedHero article={hero} onOpen={open} />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-6">
            {rest.map((a, i) => <ArticleRow key={a.id + i} article={a} onOpen={open} />)}
          </div>
          
          <RelatedSection onOpen={open} articles={feedArticles} />
        </>
      )}
    </div>
  );
}
