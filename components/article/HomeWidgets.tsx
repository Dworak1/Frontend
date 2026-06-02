'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Icon } from '@/components/ui/Icon';
import { SectionHeader, CompactRow, Cover, SourceLine, SourceDot } from './ArticleComponents';
import { SPORTS_FIXTURE, STANDINGS } from '@/lib/mock-data';

export const HeroCarousel = ({ articles, onOpen }: any) => {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI(x => (x + 1) % articles.length), 6000);
    return () => clearInterval(id);
  }, [articles.length]);

  const a = articles[i];
  if (!a) return null;

  return (
    <div className="relative">
      <div
        onClick={() => onOpen?.(a)}
        className="relative rounded-[20px] md:rounded-[24px] overflow-hidden cursor-pointer h-[320px] md:h-[500px] shadow-sm hover:shadow-md transition-shadow group"
      >
        <Cover cover={a.cover} height="100%" radius={0} className="w-full absolute inset-0" />

        {/* source info top left */}
        <div className="absolute top-3 left-3 md:top-4 md:left-4 flex items-center gap-2 bg-black/40 backdrop-blur-md py-1 md:py-1.5 px-2.5 md:px-3 rounded-full border border-white/20">
          <SourceDot src={a.src} size={16} article={a} />
          <div className="text-[10px] md:text-[11.5px] font-medium text-white/90 shadow-sm">
            {(a.original?.author?.role === 'contributor' && a.original?.author?.name)
              ? a.original.author.name
              : (a.src === 'tmn' ? 'tmn.news' : `${a.src}.com`)}{a.time && <span className="opacity-60 ml-1">• {a.time}</span>}
          </div>
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />

        {/* content */}
        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-5 pt-0">
          <div className="inline-block px-2 md:px-2.5 py-1 rounded-[4px] bg-[var(--red)] text-white text-[9px] md:text-[10px] font-bold tracking-[0.05em] uppercase mb-2 md:mb-3 shadow-lg">
            {a.tag || 'TRENDING'}
          </div>

          <div className="epilogue font-bold text-[20px] md:text-[28px] leading-[1.15] text-white text-balance mb-4 md:mb-5 group-hover:translate-x-1 transition-transform">
            {a.title}
          </div>

          <div className="flex items-center justify-between text-white/90">
            <div className="flex gap-3 md:gap-[18px] items-center text-[12px] md:text-[13px] font-bold">
              <span className="flex items-center gap-1 md:gap-1.5 hover:text-white transition-colors">
                <Icon name="thumbs-up" size={16} color="#fff" />
                {a.likes || '0'}
              </span>
              <span className="hover:text-white transition-colors">
                <Icon name="thumbs-down" size={16} color="#fff" />
              </span>
              <span className="flex items-center gap-1 md:gap-1.5 hover:text-white transition-colors">
                <Icon name="comment" size={16} color="#fff" />
                {a.comments || 0}
              </span>
            </div>
            <button className="hover:scale-110 transition-transform">
              <Icon name="share" size={18} color="#fff" />
            </button>
          </div>
        </div>
      </div>

      {/* pagination outside */}
      <div className="flex justify-center gap-2 mt-4">
        {articles.map((_: any, k: number) => (
          <button
            key={k}
            onClick={() => setI(k)}
            className={`h-1.5 rounded-full transition-all duration-300 ${k === i ? 'w-8 bg-[var(--red)]' : 'w-1.5 bg-[#D9D9D9]'}`}
          />
        ))}
      </div>
    </div>
  );
};

export const TopStoriesCard = ({ articles = [], onOpen, onAction }: any) => {
  const list = articles;
  if (list.length === 0) return null;
  return (
    <div className="bg-[var(--bg-soft)] rounded-[18px] p-3.5 md:p-[18px]">
      <SectionHeader title="Top stories" onAction={onAction} />
      <HeroCarousel articles={list} onOpen={onOpen} />
    </div>
  );
};

export const MostRecentCard = ({ articles = [], onOpen, onAction }: any) => {
  const list = articles;
  if (list.length === 0) return null;
  return (
    <div className="bg-[var(--bg-soft)] rounded-[18px] p-3.5 md:p-[18px]">
      <SectionHeader title="Most recent" onAction={onAction} />
      <div className="flex flex-col">
        {list.map((a: any, idx: number) => (
          <CompactRow key={a.id || idx} article={a} onOpen={onOpen} withImage={true} />
        ))}
      </div>
    </div>
  );
};

export const LocalStoriesCard = ({ articles = [], onOpen, onAction }: any) => {
  const list = articles;
  if (list.length === 0) return null;
  return (
    <div className="bg-[var(--bg-soft)] rounded-[18px] py-3.5 px-4 md:py-[18px] md:px-5">
      <SectionHeader title="Local stories" onAction={onAction} />
      <div className="scroll-x flex gap-3.5 pb-1">
        {list.map((a: any, idx: number) => (
          <div key={a.id || idx} onClick={() => onOpen?.(a)} className="flex-[0_0_220px] cursor-pointer group">
            <Cover cover={a.cover} height={110} radius={10} className="group-hover:opacity-90 transition-opacity" />
            <div className="pt-2 px-1">
              <SourceLine src={a.src} size={14} fontSize={10.5} article={a} />
              <div className="font-bold text-[12.5px] leading-[1.3] mt-1.5 text-balance line-clamp-3">
                {a.title}
              </div>
              <div className="text-[10px] text-[var(--muted)] mt-1.5">{a.time}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SportsWidget = () => {
  const f = SPORTS_FIXTURE;
  return (
    <div className="bg-[#FFEFF1] dark:bg-[#2D1618] rounded-[18px] p-[18px] relative transition-colors duration-300">
      <div className="flex items-center justify-between mb-3.5">
        <div className="epilogue font-semibold text-xl text-[#1a1c1c] dark:text-white transition-colors">Sport stories</div>
        <button className="flex items-center gap-1.5 py-1.5 px-3 rounded-lg bg-white dark:bg-white/10 text-[11px] font-medium text-[var(--muted-2)] hover:shadow-sm transition-all">
          Explore <Icon name="chevron-right" size={11} />
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr_1fr] gap-3.5">
        {/* mini calendar */}
        <div className="bg-white dark:bg-[#1C1C1C] rounded-xl p-3.5 shadow-sm transition-colors">
          <div className="font-bold text-[13px] mb-2 text-[#1a1c1c] dark:text-white transition-colors">May 2026</div>
          <div className="grid grid-cols-7 gap-0.5 text-[9.5px] text-[var(--muted)] text-center mb-1">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <div key={d} className="py-0.5">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-0.5 text-[10.5px] text-center">
            {Array.from({ length: 35 }).map((_, idx) => {
              const d = idx - 3;
              const isHighlight = d === 2 || d === 17 || d === 27;
              const isToday = d === 6;
              const isValidDate = d > 0 && d <= 31;
              return (
                <div
                  key={idx}
                  className={`py-1 rounded-[4px] font-medium transition-colors ${isToday ? 'bg-[var(--red)] text-white font-bold' :
                    isHighlight ? 'bg-[#FFE0E2] dark:bg-[#B90014]/20 text-black dark:text-white' :
                      isValidDate ? 'text-[#1a1c1c] dark:text-white' : 'text-gray-300 dark:text-gray-700'
                    }`}
                >
                  {isValidDate ? d : ''}
                </div>
              );
            })}
          </div>
        </div>

        {/* standings */}
        <div className="bg-white dark:bg-[#1C1C1C] rounded-xl p-3.5 shadow-sm overflow-hidden transition-colors">
          <div className="grid grid-cols-[18px_1fr_28px_22px_22px_22px_22px_28px_28px] gap-1.5 text-[9.5px] text-[var(--muted)] font-bold pb-1.5 border-b border-gray-100 dark:border-white/5">
            <div></div><div>Club</div><div className="text-center">GP</div><div className="text-center">W</div><div className="text-center">D</div><div className="text-center">L</div><div className="text-center">F</div><div className="text-center">GD</div><div className="text-center">Pts</div>
          </div>
          <div className="max-h-[140px] overflow-y-auto pr-1">
            {STANDINGS.map(s => (
              <div key={s.club} className="grid grid-cols-[18px_1fr_28px_22px_22px_22px_22px_28px_28px] gap-1.5 text-[10.5px] items-center py-1 border-b border-gray-50 dark:border-white/5 last:border-0 transition-colors">
                <div className="text-[var(--muted)]">{s.rank}</div>
                <div className="flex items-center gap-1.5 min-w-0">
                  <div className="w-3.5 h-3.5 rounded-full flex-shrink-0" style={{ background: s.logo }} />
                  <span className="font-bold truncate text-[#1a1c1c] dark:text-white transition-colors">{s.club}</span>
                </div>
                <div className="text-center text-[#1a1c1c] dark:text-white transition-colors">{s.gp}</div>
                <div className="text-center text-[#1a1c1c] dark:text-white transition-colors">{s.w}</div>
                <div className="text-center text-[#1a1c1c] dark:text-white transition-colors">{s.d}</div>
                <div className="text-center text-[#1a1c1c] dark:text-white transition-colors">{s.l}</div>
                <div className="text-center text-[#1a1c1c] dark:text-white transition-colors">{s.f}</div>
                <div className="text-center text-[#1a1c1c] dark:text-white transition-colors">{s.gd}</div>
                <div className="text-center font-bold text-[#1a1c1c] dark:text-white transition-colors">{s.pts}</div>
              </div>
            ))}
          </div>
        </div>

        {/* fixture */}
        <div className="bg-white dark:bg-[#1C1C1C] rounded-xl p-3.5 shadow-sm flex flex-col justify-between transition-colors">
          <div className="font-bold text-[13px] text-center text-[#1a1c1c] dark:text-white transition-colors">{f.title}</div>
          <div className="flex items-center justify-center gap-4 py-3">
            <div className="flex flex-col items-center gap-1">
              <div className="w-9 h-9 rounded-full shadow-sm" style={{ background: f.home.color }} />
              <div className="text-[11px] font-bold text-[#1a1c1c] dark:text-white transition-colors">{f.home.code}</div>
            </div>
            <div className="font-extrabold text-[22px] text-[var(--red)]">VS</div>
            <div className="flex flex-col items-center gap-1">
              <div className="w-9 h-9 rounded-full shadow-sm" style={{ background: f.away.color }} />
              <div className="text-[11px] font-bold text-[#1a1c1c] dark:text-white transition-colors">{f.away.code}</div>
            </div>
          </div>
          <div className="text-[10px] text-[var(--muted)] text-center mb-2">{f.date}</div>
          <div className="flex items-center text-[11px] font-bold text-white rounded-lg overflow-hidden">
            <div className="flex-1 py-1.5 bg-[var(--home-color)] text-center" style={{ '--home-color': f.home.color } as any}>{f.home.code}</div>
            <div className="flex">
              <div className="px-2 py-1.5 bg-[#1a1c1c]">00</div>
              <div className="px-2 py-1.5 bg-[#1a1c1c] border-l border-gray-600">00</div>
            </div>
            <div className="flex-1 py-1.5 bg-[var(--away-color)] text-center" style={{ '--away-color': f.away.color } as any}>{f.away.code}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const TopicTile = ({ title, articles, onOpen, onCategory }: any) => (
  <div className="bg-[var(--bg-soft)] rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between mb-3">
      <div className="epilogue font-semibold text-base text-[#1a1c1c] dark:text-white transition-colors">{title}</div>
      <button onClick={onCategory} className="flex items-center gap-1 text-[11px] font-medium text-[var(--muted-2)] hover:text-[var(--red)] transition-colors">
        Show all <Icon name="chevron-right" size={11} />
      </button>
    </div>
    <div className="flex flex-col">
      {articles.map((a: any, i: number) => (
        <CompactRow key={a.id + i} article={a} onOpen={onOpen} withImage={true} />
      ))}
    </div>
  </div>
);
