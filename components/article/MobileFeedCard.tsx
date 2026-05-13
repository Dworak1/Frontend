import React from 'react';
import { Icon } from '@/components/ui/Icon';
import { SOURCES } from '@/lib/mock-data';

interface MobileFeedCardProps {
  article: any;
  onOpen?: (article: any) => void;
}

export function MobileFeedCard({ article, onOpen }: MobileFeedCardProps) {
  const source = SOURCES[article.src] || { name: article.src, letter: article.src[0].toUpperCase(), bg: '#000' };

  return (
    <div
      className="w-full flex flex-col mb-8 bg-white dark:bg-black border-b border-[#F5F5F5] dark:border-white/5 pb-8 transition-colors duration-300"
      onClick={() => onOpen?.(article)}
    >
      {/* Image & Overlays */}
      <div className="px-1.5">
        <div className="relative w-full h-[450px] bg-gray-900 rounded-t-[20px] rounded-b-none border border-[#EBEBEB] dark:border-white/10 overflow-hidden transition-colors">
          <img src={article.cover} className="w-full h-full object-cover" alt={article.title} />

          {/* Gradient overlay */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'linear-gradient(0deg, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0) 53.85%, rgba(0, 0, 0, 0) 100%)' }}
          />

          {/* Top-Left: Source Badge */}
          <div className="absolute top-[14px] left-[14px] flex items-center gap-[5px] z-10">
            <div
              className="w-[19px] h-[19px] rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0 overflow-hidden"
              style={{ backgroundColor: source.bg }}
            >
              {source.name === 'applefans.com' ? <Icon name="apple" size={12} color="#fff" /> : source.letter}
            </div>
            <span className="text-white text-[10px] font-bold leading-[15px] drop-shadow-sm">
              {source.name}{' '}
              <span className="opacity-80 font-normal ml-0.5">
                • {article.time.split(' •')[0].replace('minutes', 'mins').replace(' hours', 'h').replace(' hour', 'h')}
              </span>
            </span>
          </div>

          {/* Top-Right: Bookmark icon */}
          <button
            className="absolute top-4 right-4 text-[var(--red)] z-10"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <Icon name="bookmark-fill" size={24} color="var(--red)" />
          </button>

          {/* Bottom-Left Content */}
          <div className="absolute bottom-[24px] left-[16px] right-[32px] flex flex-col items-start gap-[12px]">
            <span className="bg-[#B90014] text-white text-[10px] font-bold uppercase tracking-[1px] px-[10px] py-[4px] rounded-full shadow-sm leading-[15px]">
              {article.tag || article.cat || 'TRENDING'}
            </span>
            <h2
              className="text-white text-[30px] font-black leading-[38px] tracking-[-0.75px] line-clamp-3 drop-shadow-md"
              style={{ fontFamily: "'Epilogue', sans-serif" }}
            >
              {article.title}
            </h2>
          </div>
        </div>
      </div>

      {/* Action Bar & Description */}
      <div className="px-4 py-3 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-12 text-[#1a1c1c] dark:text-white transition-colors">
            <div className="flex items-center gap-2.5 ml-1.5">
              <Icon name="thumbs-up" size={20} color="currentColor" stroke={2.5} />
              <span className="text-[14px] font-extrabold tracking-tight">{article.likes || '12.4k'}</span>
            </div>
            <button
              className="flex items-center"
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              <Icon name="thumbs-down" size={20} color="currentColor" stroke={2.5} />
            </button>
            <div className="flex items-center gap-2.5">
              <Icon name="comment" size={20} color="currentColor" stroke={2.5} />
              <span className="text-[14px] font-extrabold tracking-tight">{article.comments || 842}</span>
            </div>
          </div>
          <button
            className="flex items-center"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <Icon name="share" size={20} color="currentColor" stroke={2.5} className="text-[#1a1c1c] dark:text-white transition-colors" />
          </button>
        </div>

        {/* Description Text */}
        <div className="mt-1">
          <p className="text-[15px] leading-[1.4] font-medium text-[#1a1c1c] dark:text-white line-clamp-2 transition-colors">
            {article.title}
            <span className="text-[#8e8e8e] dark:text-gray-500 font-normal ml-0.5 cursor-pointer transition-colors">...more</span>
          </p>
        </div>
      </div>

      {/* Excerpt */}
      <div className="px-4 pb-2">
        <p className="text-[#1a1c1c] dark:text-gray-400 text-[14px] line-clamp-2 leading-relaxed transition-colors">
          {article.excerpt || article.body || "Read the full story on TMN News..."}
        </p>
      </div>
    </div>
  );
}
