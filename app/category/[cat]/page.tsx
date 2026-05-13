'use client';

import React from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { FeedHero, RelatedSection } from '@/components/article/FeedWidgets';
import { ArticleRow } from '@/components/article/ArticleComponents';
import { ARTICLES as AR } from '@/lib/mock-data';

export default function CategoryPage() {
  const router = useRouter();
  const params = useParams();
  const catParam = params.cat as string;
  
  // Convert slug back to title case
  const cat = catParam ? catParam.charAt(0).toUpperCase() + catParam.slice(1).replace(/-/g, ' ') : 'Politics';
  
  const open = (a: any) => router.push(`/article/${a.id}`);
  
  const all = AR.filter(a => a.cat?.toLowerCase() === cat.toLowerCase());
  const list = all.length >= 2 ? all : AR;
  const hero = list[0];
  const rest = list.slice(1, 13);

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
      
      <FeedHero article={hero} onOpen={open} />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {rest.map((a, i) => <ArticleRow key={a.id + i} article={a} onOpen={open} />)}
      </div>
      
      <RelatedSection onOpen={open} />
    </div>
  );
}
