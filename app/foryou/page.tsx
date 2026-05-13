'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { FeedHero, RelatedSection } from '@/components/article/FeedWidgets';
import { ArticleRow } from '@/components/article/ArticleComponents';
import { ARTICLES as AR } from '@/lib/mock-data';

export default function ForYouPage() {
  const router = useRouter();
  const open = (a: any) => router.push(`/article/${a.id}`);
  
  const hero = AR[0];
  const list = AR.slice(1, 15);

  return (
    <div className="fade-in pt-4 md:pt-6 px-4 md:px-14 max-w-[1280px] mx-auto pb-10">
      <div className="mb-3.5">
        <div className="epilogue font-semibold text-2xl">For you</div>
        <div className="text-[11.5px] text-[var(--muted)] mt-1">Recommended based on your interests</div>
      </div>
      
      <FeedHero article={hero} onOpen={open} />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {list.map(a => <ArticleRow key={a.id} article={a} onOpen={open} />)}
      </div>
      
      <RelatedSection onOpen={open} />
    </div>
  );
}
