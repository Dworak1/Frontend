import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/authStore';
import { Icon } from '@/components/ui/Icon';
import { SOURCES, COVERS } from '@/lib/mock-data';

export const SourceDot = ({ src, size = 18, article }: { src: string; size?: number; article?: any }) => {
  const s = SOURCES[src] || { letter: '?', bg: '#999' };

  const author = article?.original?.author;
  const avatarUrl = author?.avatar || (author?.role === 'contributor' && author?.name
    ? `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(author.name)}`
    : null);

  if (author?.role === 'contributor' && avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={author.name || ''}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
          flexShrink: 0,
        }}
      />
    );
  }

  if (src === 'applefans') {
    return (
      <div style={{
        width: size, height: size, borderRadius: '50%', background: s.bg, color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <Icon name="apple" size={size <= 16 ? 10 : 12} color="#fff" />
      </div>
    );
  }

  const displayLetter = (author?.role === 'contributor' && author?.name)
    ? author.name[0].toUpperCase()
    : s.letter;

  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', background: s.bg, color: '#fff',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size <= 18 ? 8 : 10, fontWeight: 700, flexShrink: 0,
      letterSpacing: '-0.02em',
    }}>{displayLetter}</div>
  );
};

export const SourceLine = ({ src, size = 18, fontSize = 12, article }: { src: string; size?: number; fontSize?: number; article?: any }) => {
  const s = SOURCES[src] || { name: 'tmn.news' };

  const displayName = (article?.original?.author?.role === 'contributor' && article?.original?.author?.name)
    ? article.original.author.name
    : s.name;

  return (
    <div className="flex items-center gap-1.5">
      <SourceDot src={src} size={size} article={article} />
      <span style={{ fontSize }} className="text-[#1a1c1c] dark:text-gray-300 font-medium transition-colors">{displayName}</span>
    </div>
  );
};

export const Cover = ({ cover, height = 120, radius = 8, label, style, children, className }: any) => (
  <div
    className={`relative overflow-hidden flex-shrink-0 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.04)] ${className}`}
    style={{
      height,
      borderRadius: radius,
      backgroundImage: cover ? `url("${encodeURI(cover)}")` : 'none',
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
      <SourceLine src={article.src} size={14} fontSize={11} article={article} />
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
  const user = useAuthStore(s => s.user);
  const router = useRouter();

  const [liked, setLiked] = React.useState(false);
  const [disliked, setDisliked] = React.useState(false);
  const [likesCount, setLikesCount] = React.useState(Number(article.original?.likeCount ?? article.likes) || 0);
  const [dislikesCount, setDislikesCount] = React.useState(Number(article.original?.dislikeCount) || 0);
  const [bookmarked, setBookmarked] = React.useState(false);

  // Initialize and check saved bookmark status dynamically
  React.useEffect(() => {
    if (!article.id) return;
    
    // Load current counts from article
    setLikesCount(Number(article.original?.likeCount ?? article.likes) || 0);
    setDislikesCount(Number(article.original?.dislikeCount) || 0);
    
    if (!user) return;
    
    // Check if the user already reacted in original data
    if (article.original?.userReaction === 'like') {
      setLiked(true);
      setDisliked(false);
    } else if (article.original?.userReaction === 'dislike') {
      setLiked(false);
      setDisliked(true);
    } else {
      setLiked(false);
      setDisliked(false);
    }

    async function checkSavedState() {
      try {
        const res = await fetch('/api/bookmarks');
        if (res.ok) {
          const body = await res.json();
          const savedList = body.data || [];
          const isSaved = savedList.some((b: any) => b.articleId === article.id || b.id === article.id);
          setBookmarked(isSaved);
        }
      } catch (err) {
        console.error("Failed to check saved state:", err);
      }
    }
    checkSavedState();
  }, [article.id, user?.id, article.original?.userReaction, article.original?.likeCount, article.original?.dislikeCount]);

  const toggleReaction = async (type: 'like' | 'dislike') => {
    if (!user) {
      router.push('/login');
      return;
    }

    // Optimistic UI updates
    let nextLiked = liked;
    let nextDisliked = disliked;
    let nextLikes = likesCount;
    let nextDislikes = dislikesCount;

    if (type === 'like') {
      if (liked) {
        nextLiked = false;
        nextLikes = Math.max(0, nextLikes - 1);
      } else {
        nextLiked = true;
        nextLikes += 1;
        if (disliked) {
          nextDisliked = false;
          nextDislikes = Math.max(0, nextDislikes - 1);
        }
      }
    } else {
      if (disliked) {
        nextDisliked = false;
        nextDislikes = Math.max(0, nextDislikes - 1);
      } else {
        nextDisliked = true;
        nextDislikes += 1;
        if (liked) {
          nextLiked = false;
          nextLikes = Math.max(0, nextLikes - 1);
        }
      }
    }

    setLiked(nextLiked);
    setDisliked(nextDisliked);
    setLikesCount(nextLikes);
    setDislikesCount(nextDislikes);

    try {
      const res = await fetch(`/api/articles/${article.id}/reactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type }),
      });
      if (res.ok) {
        const body = await res.json();
        setLiked(body.data.userReaction === 'like');
        setDisliked(body.data.userReaction === 'dislike');
        setLikesCount(body.data.likeCount);
        setDislikesCount(body.data.dislikeCount);
      }
    } catch (err) {
      console.error("Reaction toggle failed:", err);
    }
  };

  const handleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      router.push('/login');
      return;
    }

    const nextBookmarked = !bookmarked;
    setBookmarked(nextBookmarked);

    try {
      const res = await fetch(`/api/bookmarks/${article.id}`, {
        method: nextBookmarked ? 'POST' : 'DELETE',
      });
      if (!res.ok) {
        setBookmarked(!nextBookmarked);
      }
    } catch (err) {
      console.error("Bookmark toggle failed:", err);
      setBookmarked(!nextBookmarked);
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/article/${article.id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          url,
        });
      } catch (err) {
        // ignore
      }
    } else {
      try {
        await navigator.clipboard.writeText(url);
        alert('✨ Story link copied to clipboard!');
      } catch {
        alert(url);
      }
    }
  };

  return (
    <div className="flex items-center justify-between w-full">
      <div className="flex items-center gap-[18px]">
        <button 
          onClick={(e) => { e.stopPropagation(); toggleReaction('like'); }} 
          className={`flex items-center gap-1.5 text-[13px] font-medium transition-colors ${
            liked ? 'text-[var(--red)] font-extrabold scale-105' : 'text-[#1a1c1c] dark:text-white hover:text-[var(--red)]'
          }`}
        >
          <Icon name={liked ? "thumbs-up-fill" : "thumbs-up"} size={16} />
          <span>{likesCount}</span>
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); toggleReaction('dislike'); }} 
          className={`flex items-center gap-1.5 text-[13px] font-medium transition-colors ${
            disliked ? 'text-[var(--red)] font-extrabold scale-105' : 'text-[#1a1c1c] dark:text-white hover:text-[var(--red)]'
          }`}
        >
          <Icon name={disliked ? "thumbs-down-fill" : "thumbs-down"} size={16} />
        </button>
        <div className="flex items-center gap-1.5 text-[13px] font-medium text-[#1a1c1c] dark:text-white transition-colors">
          <Icon name="comment" size={16} />
          <span>{article.comments || 0}</span>
        </div>
      </div>
      <div className="flex items-center gap-3.5">
        <button 
          onClick={handleShare} 
          className="text-[#1a1c1c] dark:text-white hover:text-[var(--red)] transition-colors"
        >
          <Icon name="share" size={16} />
        </button>
        <button 
          onClick={handleBookmark} 
          className={`transition-colors ${
            bookmarked ? 'text-[var(--red)] scale-105' : 'text-[#1a1c1c] dark:text-white hover:text-[var(--red)]'
          }`}
        >
          <Icon name={bookmarked ? "bookmark-fill" : "bookmark"} size={16} />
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
        <SourceLine src={article.src} size={15} fontSize={11.5} article={article} />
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
