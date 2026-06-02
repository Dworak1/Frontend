import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { SOURCES } from '@/lib/mock-data';
import { useAuthStore } from '@/lib/stores/authStore';
import { SourceDot } from './ArticleComponents';

interface MobileFeedCardProps {
  article: any;
  onOpen?: (article: any) => void;
}

let cachedBookmarks: any[] | null = null;
let bookmarksPromise: Promise<any[]> | null = null;
let lastUserId: string | null = null;

async function getBookmarks(userId: string): Promise<any[]> {
  if (lastUserId !== userId) {
    cachedBookmarks = null;
    bookmarksPromise = null;
    lastUserId = userId;
  }
  if (cachedBookmarks) return cachedBookmarks;
  if (!bookmarksPromise) {
    bookmarksPromise = fetch('/api/bookmarks')
      .then(res => res.json())
      .then(body => {
        const list = body.data || [];
        cachedBookmarks = list;
        return list;
      })
      .catch(err => {
        console.error("Failed to check saved state:", err);
        bookmarksPromise = null; // Reset on error
        return [];
      });
  }
  return bookmarksPromise;
}

export function MobileFeedCard({ article, onOpen }: MobileFeedCardProps) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const source = SOURCES[article.src] || { name: article.src, letter: article.src[0].toUpperCase(), bg: '#000' };

  const displayName = (article.original?.author?.role === 'contributor' && article.original?.author?.name)
    ? article.original.author.name
    : source.name;

  const displayLetter = (article.original?.author?.role === 'contributor' && article.original?.author?.name)
    ? article.original.author.name[0].toUpperCase()
    : source.letter;

  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [likesCount, setLikesCount] = useState(Number(article.likes) || 0);
  const [bookmarked, setBookmarked] = useState(false);

  // Sync state with backend dynamically on mount and whenever user changes
  useEffect(() => {
    if (!article.id) return;
    
    if (article.original?.userReaction === 'like') {
      setLiked(true);
    } else if (article.original?.userReaction === 'dislike') {
      setDisliked(true);
    }

    if (!user) return;
    const userId = user.id;

    async function checkSavedState() {
      const savedList = await getBookmarks(userId);
      const isSaved = (savedList || []).some((b: any) => b.articleId === article.id || b.id === article.id);
      setBookmarked(isSaved);
    }
    checkSavedState();
  }, [article.id, user?.id]);

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      router.push('/login');
      return;
    }

    const nextLiked = !liked;
    setLiked(nextLiked);
    if (nextLiked) {
      setDisliked(false);
    }
    setLikesCount(prev => nextLiked ? prev + 1 : Math.max(0, prev - 1));

    try {
      const res = await fetch(`/api/articles/${article.id}/reactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: nextLiked ? 'like' : 'none' }),
      });
      if (res.ok) {
        const body = await res.json();
        setLiked(body.data.userReaction === 'like');
        setDisliked(body.data.userReaction === 'dislike');
        setLikesCount(body.data.likeCount);
      }
    } catch (err) {
      console.error("Like toggle failed:", err);
    }
  };

  const handleDislike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      router.push('/login');
      return;
    }

    const nextDisliked = !disliked;
    setDisliked(nextDisliked);
    if (nextDisliked) {
      if (liked) {
        setLiked(false);
        setLikesCount(prev => Math.max(0, prev - 1));
      }
    }

    try {
      const res = await fetch(`/api/articles/${article.id}/reactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: nextDisliked ? 'dislike' : 'none' }),
      });
      if (res.ok) {
        const body = await res.json();
        setLiked(body.data.userReaction === 'like');
        setDisliked(body.data.userReaction === 'dislike');
        setLikesCount(body.data.likeCount);
      }
    } catch (err) {
      console.error("Dislike toggle failed:", err);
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
    <div
      className="w-full flex flex-col mb-8 bg-white dark:bg-black border-b border-[#F5F5F5] dark:border-white/5 pb-8 transition-colors duration-300 cursor-pointer"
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
            <SourceDot src={article.src} size={19} article={article} />
            <span className="text-white text-[10px] font-bold leading-[15px] drop-shadow-sm">
              {displayName}{' '}
              <span className="opacity-80 font-normal ml-0.5">
                • {article.time.split(' •')[0].replace('minutes', 'mins').replace(' hours', 'h').replace(' hour', 'h')}
              </span>
            </span>
          </div>

          {/* Top-Right: Bookmark icon */}
          <button
            className="absolute top-4 right-4 z-10"
            onClick={handleBookmark}
          >
            <Icon 
              name={bookmarked ? "bookmark-fill" : "bookmark"} 
              size={24} 
              color={bookmarked ? "var(--red)" : "white"} 
            />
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
            {/* Likes */}
            <button 
              className="flex items-center gap-2.5 ml-1.5 active:scale-95 transition-transform" 
              onClick={handleLike}
            >
              <Icon 
                name={liked ? "thumbs-up-fill" : "thumbs-up"} 
                size={20} 
                color={liked ? "#DB0D14" : "currentColor"} 
                stroke={liked ? 0 : 2} 
              />
              <span className={`text-[14px] font-extrabold tracking-tight ${liked ? 'text-[#DB0D14]' : ''}`}>
                {likesCount}
              </span>
            </button>
            
            {/* Dislikes (Unlike) */}
            <button
              className="flex items-center active:scale-95 transition-transform"
              onClick={handleDislike}
            >
              <Icon 
                name={disliked ? "thumbs-down-fill" : "thumbs-down"} 
                size={20} 
                color={disliked ? "#DB0D14" : "currentColor"} 
                stroke={disliked ? 0 : 2} 
              />
            </button>

            {/* Comments Count */}
            <div 
              className="flex items-center gap-2.5 cursor-pointer active:scale-95 transition-transform"
              onClick={(e) => {
                e.stopPropagation();
                onOpen?.(article);
              }}
            >
              <Icon name="comment" size={20} color="currentColor" stroke={2} />
              <span className="text-[14px] font-extrabold tracking-tight">{article.comments || 0}</span>
            </div>
          </div>

          {/* Share */}
          <button
            className="flex items-center active:scale-95 transition-transform"
            onClick={handleShare}
          >
            <Icon name="share" size={20} color="currentColor" stroke={2} className="text-[#1a1c1c] dark:text-white transition-colors" />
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
