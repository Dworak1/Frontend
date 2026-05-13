import React from 'react';
import { Icon } from '@/components/ui/Icon';
import { SOURCES, COVERS } from '@/lib/mock-data';

export const SourceDot = ({ src, size = 18 }: { src: string; size?: number }) => {
  const s = SOURCES[src] || { letter: '?', bg: '#999' };
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', background: s.bg, color: '#fff',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size <= 18 ? 8 : 10, fontWeight: 700, flexShrink: 0,
      letterSpacing: '-0.02em',
    }}>{s.letter}</div>
  );
};

export const SourceLine = ({ src, size = 18, fontSize = 12 }: { src: string; size?: number; fontSize?: number }) => {
  const s = SOURCES[src] || { name: 'tmn.news' };
  return (
    <div className="flex items-center gap-1.5">
      <SourceDot src={src} size={size} />
      <span style={{ fontSize }} className="text-[#1a1c1c] font-medium">{s.name}</span>
    </div>
  );
};

export const Cover = ({ cover, height = 120, radius = 8, label, style, children, className }: any) => (
  <div
    className={`relative overflow-hidden flex-shrink-0 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.04)] ${className}`}
    style={{
      height,
      borderRadius: radius,
      backgroundImage: cover ? `url(${cover})` : 'none',
      backgroundColor: '#f1f1f1',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      ...style
    }}
  >
    <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_30%_20%,rgba(255,255,255,0.18),transparent_60%),radial-gradient(80%_60%_at_80%_100%,rgba(0,0,0,0.25),transparent_60%)]" />
    {label && (
      <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-[var(--red)] text-white text-[10px] font-bold tracking-wider uppercase">
        {label}
      </div>
    )}
    {children}
  </div>
);

export const CompactRow = ({ article, onOpen, withImage = false }: any) => (
  <div onClick={() => onOpen?.(article)} className="flex gap-2.5 py-2.5 px-1 cursor-pointer border-b border-black/5 hover:bg-black/5 transition-colors items-center">
    <div className="flex-1 min-w-0 order-1 md:order-2">
      <SourceLine src={article.src} size={14} fontSize={11} />
      <div className="font-bold text-[13px] leading-tight mt-1 text-balance">
        {article.title}
      </div>
      <div className="text-[10.5px] text-[var(--muted)] mt-1.5">{article.time}</div>
    </div>
    {withImage && (
      <Cover 
        cover={article.cover} 
        height={72} 
        radius={8} 
        className="w-[84px] order-2 md:order-1" 
      />
    )}
  </div>
);

// Action row: like/dislike/comments + share/save
export const ActionRow = ({ article, compact = false }: any) => {
  return (
    <div className="flex items-center justify-between w-full">
      <div className="flex items-center gap-[18px]">
        <button className="flex items-center gap-1.5 text-[13px] font-medium text-[#1a1c1c] hover:text-[var(--red)] transition-colors">
          <Icon name="thumbs-up" size={16} />
          <span>{article.likes || '12.4k'}</span>
        </button>
        <button className="text-[#1a1c1c] hover:text-[var(--red)] transition-colors">
          <Icon name="thumbs-down" size={16} />
        </button>
        <button className="flex items-center gap-1.5 text-[13px] font-medium text-[#1a1c1c] hover:text-[var(--red)] transition-colors">
          <Icon name="comment" size={16} />
          <span>{article.comments || 842}</span>
        </button>
      </div>
      <div className="flex items-center gap-3.5">
        <button className="text-[#1a1c1c] hover:text-[var(--red)] transition-colors"><Icon name="share" size={16} /></button>
        <button className="text-[#1a1c1c] hover:text-[var(--red)] transition-colors">
          <Icon name="bookmark" size={16} />
        </button>
      </div>
    </div>
  );
};

// Card: horizontal article row (used in lists, feeds, saved)
export const ArticleRow = ({ article, onOpen }: any) => {
  return (
    <div
      onClick={() => onOpen?.(article)}
      className="flex flex-row md:flex-row gap-4 p-3.5 rounded-[14px] bg-white shadow-[var(--shadow-card)] cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
    >
      <div className="flex-1 flex flex-col gap-1 min-w-0 order-1 md:order-2">
        <SourceLine src={article.src} size={15} fontSize={11.5} />
        <div className="font-bold text-[13px] md:text-sm leading-[1.3] text-[#1a1c1c] text-balance line-clamp-3 mt-0.5">
          {article.title}
        </div>
        <div className="text-[10px] md:text-[11px] text-[var(--muted)] mt-1.5 font-medium">
          {article.time} • <span className="text-black/60">by {article.author || (article.src === 'applefans' ? 'Aman Gupta' : 'Staff Writer')}</span>
        </div>
      </div>
      <Cover 
        cover={article.cover} 
        height={88} 
        radius={12} 
        className="w-[100px] md:h-[125px] md:w-[180px] md:rounded-[12px] order-2 md:order-1" 
      />
    </div>
  );
};

export const SectionHeader = ({ title, subtitle, action = 'Show all', onAction, icon }: any) => (
  <div className="flex items-center justify-between mb-4">
    <div>
      <div className="epilogue font-semibold text-[20px] md:text-xl text-black">{title}</div>
      {subtitle && <div className="text-[11.5px] text-[var(--muted)] mt-0.5">{subtitle}</div>}
    </div>
    {action && (
      <button onClick={onAction} className="flex items-center gap-1 py-1 px-3 rounded-full bg-[#F5F5F5] text-[11px] font-medium text-[#666] hover:bg-black/10 transition-colors border border-black/5">
        {action} <Icon name="chevron-right" size={11} className="opacity-70" />
      </button>
    )}
  </div>
);
