'use client';

import React from 'react';
import { Icon } from '@/components/ui/Icon';
import { Cover, SourceDot, ActionRow, ArticleRow } from './ArticleComponents';
import { TopicTile } from './HomeWidgets';
import { SOURCES } from '@/lib/mock-data';

export const FeedHero = ({ article, onOpen }: any) => (
  <div
    onClick={() => onOpen?.(article)}
    className="flex flex-col md:grid md:grid-cols-[1fr_1.1fr] gap-4 md:gap-[18px] md:p-[18px] md:rounded-2xl md:bg-white dark:md:bg-[#1C1C1C] md:shadow-[var(--shadow-card)] cursor-pointer mb-6 md:mb-[18px] hover:shadow-md transition-all dark:hover:shadow-white/10"
  >
    {/* Mobile Card Layout */}
    <div className="md:hidden flex flex-col bg-white dark:bg-black rounded-t-[16px] overflow-hidden transition-colors">
      <div className="relative h-[380px] w-full">
        <Cover cover={article.cover} height="100%" radius={0} className="absolute inset-0 w-full h-full object-cover rounded-[16px]" />
        
        {/* Top Info */}
        <div className="absolute top-3 left-3 right-3 flex justify-between items-start z-10">
          <div className="flex items-center gap-1.5 text-white/90 text-[11px] font-medium drop-shadow-md">
            <SourceDot src={article.src} size={18} article={article} />
            {(article?.original?.author?.role === 'contributor' && article?.original?.author?.name)
              ? article.original.author.name
              : (article.src === 'tmn' ? 'tmn.news' : `${article.src}.com`)} • {article.time}
          </div>
          <div className="bg-[var(--red)] p-1.5 rounded-[4px] shadow-sm">
            <Icon name="check" size={10} color="#fff" stroke={3} />
          </div>
        </div>

        {/* Bottom Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent pointer-events-none rounded-[16px]" />

        {/* Bottom Title */}
        <div className="absolute bottom-4 left-4 right-4 z-10">
          <div className="inline-block px-2.5 py-1 rounded-[4px] bg-[var(--red)] text-white text-[10px] font-extrabold tracking-[0.05em] uppercase mb-2 shadow-lg">
            {article.tag || 'TRENDING'}
          </div>
          <div className="font-extrabold text-[28px] leading-[1.1] text-white drop-shadow-md">
            {article.title}
          </div>
        </div>
      </div>

      <div className="pt-3 pb-4">
        <div className="pt-1.5 pb-2 transition-colors border-t border-black/5 dark:border-white/5 mt-1 px-1">
          <ActionRow article={article} />
        </div>
        <div className="text-[14px] leading-[1.5] text-[#333] dark:text-[#a0a0a0] line-clamp-2 px-1 transition-colors">
          {article.excerpt}...<span className="text-[var(--muted)]">more</span>
        </div>
      </div>
    </div>

    {/* Desktop Layout (Preserved) */}
    <div className="hidden md:block">
      <Cover cover={article.cover} height={240} radius={12} className="w-full" />
    </div>
    <div className="hidden md:flex flex-col">
      <div className="flex items-center gap-2 mb-2.5">
        <SourceDot src={article.src} size={20} article={article} />
        <span className="text-[13px] font-semibold text-[#1a1c1c] dark:text-white transition-colors">
          {(article?.original?.author?.role === 'contributor' && article?.original?.author?.name)
            ? article.original.author.name
            : (SOURCES[article.src] || { name: 'tmn.news' }).name}
        </span>
        <Icon name="check" size={12} color="var(--red)" />
      </div>
      <div className="font-bold text-2xl leading-[1.2] text-balance text-[#1a1c1c] dark:text-white transition-colors">{article.title}</div>
      <div className="text-[11.5px] text-[var(--muted)] my-2.5">{article.time}</div>
      <div className="text-[13px] leading-[1.55] text-[#3E3232] dark:text-[#a0a0a0] line-clamp-5 transition-colors">{article.excerpt}</div>
      <div className="flex-1" />
      <div className="pt-3 border-t border-black/5 dark:border-white/5 mt-4 transition-colors">
        <ActionRow article={article} />
      </div>
    </div>
  </div>
);

export const RelatedSection = ({ onOpen, articles = [] }: any) => {
  if (articles.length === 0) return null;

  // Simple grouping from whatever articles we have
  const groups = {
    'India': articles.slice(0, 4),
    'World': articles.slice(4, 8),
    'Technology': articles.slice(8, 12),
    'Sports': articles.slice(12, 16),
  };

  // Only render groups that actually have articles
  const activeGroups = Object.entries(groups).filter(([k, v]) => v && v.length > 0);
  if (activeGroups.length === 0) return null;

  return (
    <div className="mt-[30px] pt-6 border-t border-black/5">
      <div className="font-bold text-xl mb-[18px]">Recommended stories</div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-[18px]">
        {activeGroups.map(([k, v]) => (
          <TopicTile key={k} title={k} articles={v} onOpen={onOpen} onCategory={() => {}} />
        ))}
      </div>
    </div>
  );
};
