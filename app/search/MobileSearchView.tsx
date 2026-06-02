'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import type { Article } from '@/lib/types/api';
import { SOURCES } from '@/lib/mock-data';

interface MobileSearchViewProps {
  results: Article[];
  q?: string;
  topStories?: any[];
}

const CATEGORIES = [
  { id: 'trending', label: 'TRENDING', active: true },
  { id: 'politics-1', label: 'POLITICS' },
  { id: 'science', label: 'SCIENCE' },
  { id: 'sports', label: 'SPORTS' },
  { id: 'travel', label: 'TRAVEL' },
  { id: 'local', label: 'LOCAL' },
  { id: 'arts', label: 'ARTS' },
  { id: 'technology', label: 'TECHNOLOGY' },
  { id: 'education', label: 'EDUCATION' },
  { id: 'entertainment', label: 'ENTERTAINMENT' },
  { id: 'politics-2', label: 'POLITICS' },
  { id: 'business', label: 'BUSINESS' },
  { id: 'environment', label: 'ENVIRONMENT' },
  { id: 'world-news', label: 'WORLD NEWS' },
  { id: 'lifestyle', label: 'LIFESTYLE' },
  { id: 'health', label: 'HEALTH' },
];

const TRENDING_TOPICS = [
  { cat: 'Global Tensions', topic: '#TrumpVsIran' },
  { cat: 'IPL Trending', topic: '#SanjuSamson' },
  { cat: 'Trending in Music', topic: '#ArijitSingh' },
  { cat: 'Trending Locally', topic: '#SaturdayVibes' },
  { cat: 'Trending in Politics', topic: '#HaarKumar' },
];

export const MobileSearchView: React.FC<MobileSearchViewProps> = ({ results, q, topStories = [] }) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsOpen(true), 10);
    return () => clearTimeout(timer);
  }, []);

  const router = useRouter();

  return (
    <div 
      className={`transition-colors transition-opacity duration-300 ease-in-out ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Container flows naturally to allow page scrolling */}
      <div className="flex flex-col pb-10 pt-4">

        {/* Component 2: Category Pills Grid */}
        <div className="px-4 mt-4">
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map((cat, index) => (
              <button
                key={cat.id}
                onClick={() => router.push(cat.id === 'trending' ? '/' : `/category/${cat.id.replace(/-\d+$/, '')}`)}
                className={`animate-tag-stagger flex items-center justify-center h-[30px] px-[14px] py-[6px] rounded-full text-[11px] leading-[9px] uppercase transition-all duration-200 active:scale-95 ${
                  cat.active 
                    ? 'font-normal bg-[#DB0D14] text-white shadow-[0_5.7px_8.6px_-1.7px_rgba(185,0,20,0.2),0_2.3px_3.4px_-2.3px_rgba(185,0,20,0.2)]' 
                    : 'font-bold bg-[#E8E8E8] text-[#1A1C1C] active:bg-gray-200'
                }`}
                style={{ animationDelay: `${index * 45}ms` }}
              >
                {cat.active && <Icon name="trending-up" size={14} color="white" className="mr-1" stroke={2.5} />}
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Component 3: Trending List */}
        <div className="px-4 mt-8">
          <div className="flex flex-col gap-[10px]">
            {TRENDING_TOPICS.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between group active:bg-gray-200 dark:active:bg-[#1A1C1C] transition-colors duration-150 h-[50px] px-2 -mx-2 rounded-lg">
                <div className="flex flex-col justify-center">
                  <span className="text-[11px] font-normal text-black/55 dark:text-white/[0.54] leading-[13px] tracking-normal mb-0.5">{item.cat}</span>
                  <span className="text-[15px] font-bold text-[#1a1c1c] dark:text-white transition-colors leading-[18px]">{item.topic}</span>
                </div>
                <button className="p-2 -mr-2 text-black/55 dark:text-white/[0.54]">
                  <Icon name="more-vertical" size={20} color="currentColor" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {topStories && topStories.length > 0 && (
        <div className="px-4 mt-10 pb-24">
          <h2 className="text-[20px] font-bold leading-[20px] text-[#1a1c1c] dark:text-white mb-6 epilogue transition-colors">Top stories for you</h2>
          
          <div className="flex flex-col gap-[10px]">
            {topStories.map((article) => {
              const source = SOURCES[article.src] || { name: article.src, letter: '?', bg: '#000' };

              const displayName = (article.original?.author?.role === 'contributor' && article.original?.author?.name)
                ? article.original.author.name
                : source.name;

              const displayLetter = (article.original?.author?.role === 'contributor' && article.original?.author?.name)
                ? article.original.author.name[0].toUpperCase()
                : source.letter;

              return (
                <div 
                  key={article.id} 
                  className="flex items-center gap-[9px] group active:bg-gray-200 dark:active:bg-[#1C1C1C] transition-colors duration-150 rounded-xl"
                >
                  {/* Thumbnail */}
                  <div className="w-[101px] h-[100px] shrink-0 rounded-[9px] overflow-hidden bg-gray-200 dark:bg-[#1C1C1C] shadow-sm border border-black/5 dark:border-white/5 transition-colors">
                    <img src={article.cover} className="w-full h-full object-cover" alt="" />
                  </div>
                  
                  {/* Content */}
                  <div className="flex flex-col justify-center gap-[6px] flex-1 min-w-0">
                    <div className="flex items-center gap-[5px]">
                      <div 
                        className="w-[19px] h-[19px] rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0"
                        style={{ backgroundColor: source.bg }}
                      >
                        {displayName === 'applefans.com' ? <Icon name="apple" size={10} color="white" /> : displayLetter}
                      </div>
                      <span className="text-[10px] font-normal leading-[12px] text-[#1a1c1c] dark:text-white transition-colors truncate">{displayName}</span>
                    </div>
                    
                    <h3 className="text-[12px] font-bold leading-[18px] text-[#1a1c1c] dark:text-white line-clamp-2 transition-colors">
                      {article.title}
                    </h3>
                    
                    <div className="text-[9px] font-normal leading-[11px] text-gray-400 dark:text-gray-500 transition-colors truncate">
                      {article.time.split(' •')[0]} • {article.time.split('by ')[1] || 'Staff'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        )}
      </div>
    </div>
  );
};
