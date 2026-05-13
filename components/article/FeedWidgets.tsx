'use client';

import React from 'react';
import { Icon } from '@/components/ui/Icon';
import { Cover, SourceDot, ActionRow, ArticleRow } from './ArticleComponents';
import { TopicTile } from './HomeWidgets';
import { ARTICLES as AR, SOURCES } from '@/lib/mock-data';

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
            <div className="w-5 h-5 rounded-full bg-black flex items-center justify-center">
              <Icon name="apple" size={12} color="#fff" />
            </div>
            {article.src}.com • {article.time}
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
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-1.5 text-[#1a1c1c] dark:text-white font-bold text-[13px] transition-colors"><Icon name="thumbs-up" size={18} stroke={1.5} /> 12.4k</button>
            <button className="text-[#1a1c1c] dark:text-white transition-colors"><Icon name="thumbs-down" size={18} stroke={1.5} /></button>
            <button className="flex items-center gap-1.5 text-[#1a1c1c] dark:text-white font-bold text-[13px] transition-colors"><Icon name="message-square" size={18} stroke={1.5} /> 842</button>
          </div>
          <button className="text-[#1a1c1c] dark:text-white transition-colors"><Icon name="share" size={18} stroke={1.5} /></button>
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
        <SourceDot src={article.src} size={20} />
        <span className="text-[13px] font-semibold text-[#1a1c1c] dark:text-white transition-colors">{(SOURCES[article.src] || {}).name}</span>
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

export const RelatedSection = ({ onOpen }: any) => {
  const groups = {
    'India': [AR[14], AR[1], AR[2], AR[3]],
    'World': [AR[14], AR[1], AR[2], AR[3]],
    'Technology': [AR[6], AR[7], AR[2], AR[3]],
    'Science': [AR[14], AR[1], AR[2], AR[3]],
    'Entertainment': [AR[8], AR[9], AR[10], AR[11]],
    'Sports': [AR[8], AR[9], AR[10], AR[11]],
  };
  return (
    <div className="mt-[30px] pt-6 border-t border-black/5">
      <div className="font-bold text-xl mb-[18px]">Recommended stories</div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-[18px]">
        {Object.entries(groups).map(([k, v]) => (
          <TopicTile key={k} title={k} articles={v} onOpen={onOpen} onCategory={() => {}} />
        ))}
      </div>
    </div>
  );
};
