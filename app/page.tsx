'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { 
  TopStoriesCard, 
  MostRecentCard, 
  LocalStoriesCard, 
  SportsWidget, 
  TopicTile 
} from '@/components/article/HomeWidgets';
import { ARTICLES as A, SOURCES } from '@/lib/mock-data';

export default function HomePage() {
  const router = useRouter();

  const groups = useMemo(() => {
    const pickFor = (cat: string) => A.filter(x => x.cat === cat).slice(0, 4);
    const fallback = (n: number) => A.slice(0, n);
    return {
      'India': fallback(4),
      'World': fallback(4),
      'Technology': pickFor('Technology').length >= 4 ? pickFor('Technology') : [A[14], A[6], A[8], A[11]].filter(Boolean),
      'Science': pickFor('Science').length >= 4 ? pickFor('Science') : [A[14], A[3], A[2], A[8]].filter(Boolean),
      'Entertainment': [A[8], A[9], A[10], A[11]].filter(Boolean),
      'Sports': [A[8], A[9], A[10], A[11]].filter(Boolean),
    };
  }, []);

  const onOpen = (article: any) => {
    router.push(`/article/${article.id}`);
  };

  const onCategory = (cat: string) => {
    router.push(`/category/${cat.toLowerCase()}`);
  };

  return (
    <>
      {/* Mobile Vertical Feed (< 768px) */}
      <div className="block md:hidden w-full bg-white dark:bg-black pb-4 transition-colors duration-300">
        {A.map((article) => {
          const source = SOURCES[article.src] || { name: article.src, letter: article.src[0].toUpperCase(), bg: '#000' };
          return (
            <div key={article.id} className="w-full flex flex-col mb-8 bg-white dark:bg-black border-b border-[#F5F5F5] dark:border-white/5 pb-8 transition-colors duration-300" onClick={() => onOpen(article)}>
              {/* Image & Overlays - Match Figma exactly */}
              <div className="px-1.5">
                <div className="relative w-full h-[450px] bg-gray-900 rounded-t-[20px] rounded-b-none border border-[#EBEBEB] dark:border-white/10 overflow-hidden">
                  <img src={article.cover} className="w-full h-full object-cover" alt={article.title} />
                  
                  {/* Gradient overlay - Precise Figma spec */}
                  <div 
                    className="absolute inset-0 pointer-events-none" 
                    style={{ background: 'linear-gradient(0deg, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0) 53.85%, rgba(0, 0, 0, 0) 100%)' }}
                  />

                  {/* Top-Left: Source Badge (Frame 11) */}
                  <div className="absolute top-[14px] left-[14px] flex items-center gap-[5px] z-10">
                    <div 
                      className="w-[19px] h-[19px] rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0 overflow-hidden"
                      style={{ backgroundColor: source.bg }}
                    >
                      {source.name === 'applefans.com' ? <Icon name="apple" size={12} color="#fff" /> : source.letter}
                    </div>
                    <span className="text-white text-[10px] font-bold leading-[15px] drop-shadow-sm">
                      {source.name} <span className="opacity-80 font-normal ml-0.5">• {article.time.split(' •')[0].replace('minutes', 'mins').replace(' hours', 'h').replace(' hour', 'h')}</span>
                    </span>
                  </div>

                  {/* Top-Right: Solid Bookmark icon */}
                  <button className="absolute top-4 right-4 text-[var(--red)] z-10" onClick={(e) => { e.stopPropagation(); }}>
                    <Icon name="bookmark-fill" size={24} color="var(--red)" />
                  </button>

                  {/* Bottom-Left Content Container (118px height) */}
                  <div className="absolute bottom-[24px] left-[16px] right-[32px] flex flex-col items-start gap-[12px]">
                    {/* Category pill (Sports etc) */}
                    <span className="bg-[#B90014] text-white text-[10px] font-bold uppercase tracking-[1px] px-[10px] py-[4px] rounded-full shadow-sm leading-[15px]">
                      {article.tag || article.cat}
                    </span>
                    {/* Main Title (Epilogue 900) */}
                    <h2 className="text-white text-[30px] font-black leading-[38px] tracking-[-0.75px] line-clamp-3 drop-shadow-md" style={{ fontFamily: "'Epilogue', sans-serif" }}>
                      {article.title}
                    </h2>
                  </div>
                </div>
              </div>

              {/* Action Bar & Description */}
              <div className="px-4 py-3 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-12 text-[#000000] dark:text-white transition-colors">
                    <div className="flex items-center gap-2.5 ml-1.5">
                      <Icon name="thumbs-up" size={20} color="currentColor" stroke={2.2} />
                      <span className="text-[14px] font-extrabold tracking-tight">{article.likes || '12.4k'}</span>
                    </div>
                    <button className="flex items-center" onClick={(e) => { e.stopPropagation(); }}>
                      <Icon name="thumbs-down" size={20} color="currentColor" stroke={2.2} />
                    </button>
                    <div className="flex items-center gap-2.5">
                      <Icon name="comment" size={20} color="currentColor" stroke={2.2} />
                      <span className="text-[14px] font-extrabold tracking-tight">{article.comments || 842}</span>
                    </div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); }}>
                    <Icon name="share" size={20} color="currentColor" stroke={2.2} className="text-[#000000] dark:text-white transition-colors" />
                  </button>
                </div>

                {/* Description Text */}
                <div className="mt-1">
                  <p className="text-[15px] leading-[1.4] font-medium text-[#1a1a1a] dark:text-white line-clamp-2 transition-colors">
                    {article.title}
                    <span className="text-[#8e8e8e] font-normal ml-0.5 cursor-pointer">...more</span>
                  </p>
                </div>
              </div>

              {/* Excerpt */}
              <div className="px-4 pb-2">
                <p className="text-[#1a1c1c] dark:text-[#a0a0a0] text-[14px] line-clamp-2 leading-relaxed transition-colors">
                  {article.excerpt || article.body || "Read the full story on TMN News..."}
                  <span className="text-black/40 dark:text-white/20 ml-1">...more</span>
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Dashboard (>= 768px) */}
      <div className="hidden md:block fade-in pt-6 px-14 max-w-[1280px] mx-auto relative overflow-x-visible">
        {/* premium background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120%] h-[500px] bg-[radial-gradient(ellipse_at_top,rgba(112,0,255,0.08),rgba(255,0,92,0.05),transparent_70%)] pointer-events-none -z-10" />

        {/* briefing header */}
        <div className="flex items-start justify-between mb-[18px]">
          <div className="transition-colors">
            <div className="epilogue font-extrabold text-[26px] text-[#1a1c1c] dark:text-white transition-colors">Your briefing</div>
            <div className="text-[12px] text-[#1a1c1c] dark:text-white/60 mt-1.5 transition-colors">Wednesday, 6 May</div>
          </div>
          <div className="flex items-center gap-2.5 py-2 px-3.5 bg-[#ECECEC]/50 dark:bg-white/10 rounded-[14px] transition-colors">
            <div className="text-[22px]">🌤️</div>
            <div>
              <div className="text-[10.5px] text-black/55 dark:text-white/50 font-medium transition-colors">Maharashtra</div>
              <div className="text-[17px] font-bold leading-none text-[#1a1c1c] dark:text-white transition-colors">
                32°C <span className="text-black/45 dark:text-white/40 text-[14px] font-medium ml-1">27°C</span>
              </div>
            </div>
          </div>
        </div>

        {/* top stories + most recent */}
        <div className="grid grid-cols-1 xl:grid-cols-[1.55fr_1fr] gap-[18px] mb-[18px]">
          <TopStoriesCard onOpen={onOpen} />
          <MostRecentCard onOpen={onOpen} />
        </div>

        <div className="mb-[18px]">
          <LocalStoriesCard onOpen={onOpen} />
        </div>

        <div className="mb-6">
          <SportsWidget />
        </div>

        {/* your topics */}
        <div className="flex items-center justify-between mb-3.5">
          <div className="transition-colors">
            <div className="epilogue font-semibold text-xl text-[#1a1c1c] dark:text-white transition-colors">Your topics</div>
            <div className="text-[11.5px] text-[var(--muted)] mt-1 transition-colors">Recommended based on your interests</div>
          </div>
          <button className="flex items-center gap-2 py-2.5 px-4 rounded-[14px] bg-[var(--grey-100)] text-[12px] font-semibold text-[var(--muted-2)] hover:bg-black/10 dark:hover:bg-white/10 transition-all">
            <Icon name="plus" size={13} color="#6C6363" /> Customise
          </button>
        </div>

        <div className="grid grid-cols-2 gap-[18px] mb-10">
          {Object.entries(groups).map(([k, v]) => (
            <TopicTile 
              key={k} 
              title={k} 
              articles={v} 
              onOpen={onOpen} 
              onCategory={() => onCategory(k)} 
            />
          ))}
        </div>
      </div>
    </>
  );
}

