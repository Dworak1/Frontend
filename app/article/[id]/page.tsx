'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { Cover, ActionRow, ArticleRow } from '@/components/article/ArticleComponents';
import type { Comment } from '@/lib/types/api';
import { useAuthStore } from '@/lib/stores/authStore';
import { formatRelative } from '@/lib/utils/format';

const Quote = ({ text }: { text: string }) => (
  <div className="my-6 p-5.5 bg-white dark:bg-[#1C1C1E] border border-red-100 dark:border-white/5 border-l-4 border-l-[var(--red)] rounded-2xl relative transition-colors">
    <div className="absolute -top-0.5 left-6">
      <Icon name="quote" size={28} color="var(--red)" />
    </div>
    <div className="font-semibold italic text-[18px] leading-[1.5] text-[#1a1c1c] dark:text-white text-balance transition-colors">
      {text}
    </div>
  </div>
);

export default function ArticlePage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const user = useAuthStore((s) => s.user);

  const [article, setArticle] = useState<any | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [following, setFollowing] = useState(false);
  const [related, setRelated] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadArticleData() {
      try {
        // 1. Fetch single article
        const artRes = await fetch(`/api/articles/${id}`);
        if (!artRes.ok) throw new Error('Article not found');
        const artBody = await artRes.json();
        const artData = artBody.data;

        const tr = artData.translations?.en || Object.values(artData.translations || {})[0] || {};
        const mappedArt = {
          id: artData.id,
          src: 'tmn',
          cover: artData.coverImage?.url || artData.media?.[0]?.url || 'https://images.unsplash.com/photo-1555848962-6e79363ec58f',
          title: tr.title || 'Untitled Story',
          excerpt: tr.brief || 'Read the full story...',
          body: tr.body || '',
          time: formatRelative(artData.approvedAt || artData.createdAt),
          author: artData.author?.name || 'Staff Writer',
          tag: artData.tags?.[0] || 'TRENDING',
          cat: 'World',
          likes: String(artData.likeCount || 0),
          comments: artData.commentCount || 0,
          original: artData
        };

        // 2. Fetch comments
        const commentsRes = await fetch(`/api/articles/${id}/comments`, { cache: 'no-store' });
        if (commentsRes.ok) {
          const commentsBody = await commentsRes.json();
          const fetchedComments = commentsBody.data || [];
          setComments(fetchedComments);
          mappedArt.comments = fetchedComments.length;
        }

        // 3. Fetch follow status if logged in
        if (user && artData.authorId) {
          const followRes = await fetch(`/api/users/${artData.authorId}/follow`, { cache: 'no-store' });
          if (followRes.ok) {
            const followBody = await followRes.json();
            setFollowing(!!followBody.data?.isFollowing);
          }
        } else {
          setFollowing(false);
        }

        setArticle(mappedArt);

        // 4. Fetch related articles from feed
        const feedRes = await fetch('/api/feed');
        if (feedRes.ok) {
          const feedBody = await feedRes.json();
          const items = (feedBody.data || []).filter((x: any) => x._type !== 'ad' && x.id !== id);
          
          const mappedRelated = items.slice(0, 4).map((art: any, index: number) => {
            const rTr = art.translations?.en || Object.values(art.translations || {})[0] || {};
            return {
              id: art.id,
              src: 'tmn',
              cover: art.coverImage?.url || art.media?.[0]?.url || 'https://images.unsplash.com/photo-1555848962-6e79363ec58f',
              title: rTr.title || 'Related Story',
              time: formatRelative(art.approvedAt || art.createdAt),
              author: art.author?.name || 'Staff Writer',
              cat: 'World'
            };
          });
          setRelated(mappedRelated);
        }

      } catch (err: any) {
        setError(err.message || 'Failed to load article');
      } finally {
        setLoading(false);
      }
    }
    loadArticleData();
  }, [id, user?.id]);

  const handlePostComment = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (!commentText.trim() || submittingComment) return;
    setSubmittingComment(true);

    try {
      const res = await fetch(`/api/articles/${id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: commentText }),
      });

      if (!res.ok) {
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to post comment');
      }

      const body = await res.json();
      const newComment = body.data;

      setComments(prev => {
        const next = [newComment, ...prev];
        setArticle((art: any) => art ? { ...art, comments: next.length } : null);
        return next;
      });
      setCommentText('');
    } catch (err: any) {
      alert(err.message || 'Error posting comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    if (!article || !article.original?.authorId) return;

    const authorId = article.original.authorId;
    const nextFollowing = !following;

    setFollowing(nextFollowing);

    try {
      const res = await fetch(`/api/users/${authorId}/follow`, {
        method: nextFollowing ? 'POST' : 'DELETE',
      });

      if (!res.ok) {
        setFollowing(!nextFollowing);
        if (res.status === 401) {
          router.push('/login');
        } else {
          alert('Failed to update follow status');
        }
      }
    } catch (err) {
      setFollowing(!nextFollowing);
      alert('Error updating follow status');
    }
  };

  const onOpen = (rArt: any) => {
    router.push(`/article/${rArt.id}`);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-3 min-h-screen bg-white dark:bg-black">
        <div className="w-8 h-8 rounded-full border-4 border-[#E31B23]/25 border-t-[#E31B23] animate-spin" />
        <span className="text-[12px] text-gray-500">Loading story details…</span>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-4 min-h-screen bg-white dark:bg-black text-center px-6">
        <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/30 flex items-center justify-center text-[var(--red)]">
          <Icon name="bell" size={24} />
        </div>
        <div>
          <h2 className="text-[18px] font-bold mb-1">Story not found</h2>
          <p className="text-[13px] text-gray-500">{error || 'This article may have been removed.'}</p>
        </div>
        <button 
          onClick={() => router.push('/')} 
          className="px-6 py-2.5 rounded-full bg-[#E31B23] text-white font-bold text-[14px] shadow-sm hover:opacity-90 transition-all"
        >
          Go Back Home
        </button>
      </div>
    );
  }

  return (
    <>
    <div className="fade-in pt-4 md:pt-6 px-4 md:px-14 max-w-[1280px] mx-auto pb-16 transition-colors duration-300">
      <button 
        onClick={() => router.back()} 
        className="flex items-center gap-2 text-[13px] font-semibold text-[#1a1c1c] dark:text-white mb-3 hover:opacity-70 transition-opacity"
      >
        <Icon name="arrow-left" size={16} /> Home &gt; {article.cat || 'World'}
      </button>

      <div className="max-w-[760px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-[18px]">
          <div className="epilogue font-semibold text-[24px] md:text-[32px] leading-[1.15] text-balance flex-1 text-[#1a1c1c] dark:text-white transition-colors">{article.title}</div>
          <button className="flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-full bg-[var(--red)] text-white text-[12px] font-bold shrink-0 mt-1.5 hover:shadow-md transition-all">
            <Icon name="speaker" size={14} color="#fff" /> Listen
          </button>
        </div>

        <Cover cover={article.cover} height={340} radius={12} className="w-full" />

        <div className="text-[15px] leading-[1.7] text-[#1a1c1c] dark:text-[#a0a0a0] mt-5.5 font-medium transition-colors">
          {article.excerpt || 'A developing story from the TMN newsroom.'}
        </div>

        <div className="my-[22px] mb-[18px]">
          <ActionRow article={article} />
        </div>

        {/* author card */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--bg-soft)] dark:bg-[#1C1C1C] mb-[22px] shadow-sm transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-[42px] h-[42px] rounded-full overflow-hidden border border-black/5 dark:border-white/10 shrink-0">
              <img 
                src={article.original?.author?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${article.original?.author?.name || 'Felix'}`} 
                className="w-full h-full object-cover" 
                alt="Author" 
              />
            </div>
            <div>
              <div className="font-bold text-[14px] text-[#1a1c1c] dark:text-white transition-colors">
                {article.original?.author?.name || "Anonymous"}
              </div>
              <div className="text-[11.5px] text-[var(--muted)] capitalize">
                {article.original?.author?.role?.replace('_', ' ') || 'Staff Writer'} • 6 min read
              </div>
            </div>
          </div>
          <button 
            onClick={handleFollowToggle} 
            className={`py-2 px-4 rounded-full text-[12px] font-bold transition-all ${
              following 
                ? 'bg-white dark:bg-transparent text-[var(--red)] border border-[var(--red)]' 
                : 'bg-[var(--red)] text-white shadow-sm'
            }`}
          >
            {following ? 'Following' : '+ Follow'}
          </button>
        </div>

        {/* body */}
        <div className="text-[15px] leading-[1.75] text-[#1a1c1c] dark:text-white whitespace-pre-wrap text-balance transition-colors">
          {(article.body || '').split('\n\n').map((p: string, i: number) => (
            <React.Fragment key={i}>
              <p className="mb-[18px]">{p}</p>
              {i === 0 && article.quote && <Quote text={article.quote} />}
            </React.Fragment>
          ))}
        </div>

        {/* comments listing and posting */}
        <div className="mt-9">
          <div className="epilogue font-semibold text-xl mb-2 text-[#1a1c1c] dark:text-white transition-colors">
            Comments ({comments.length})
          </div>

          {/* Desktop comments listing and posting */}
          <div className="hidden md:block">
            <div className="flex items-center gap-3 h-[44px] rounded-full px-3 bg-white dark:bg-[#1C1C1E] border border-black/10 dark:border-white/10 shadow-sm md:py-2 md:px-3.5 md:mt-4 md:mb-6">
              <div className="w-[28px] h-[28px] rounded-full overflow-hidden border border-black/5 dark:border-white/10 shrink-0 bg-[var(--red)] flex items-center justify-center">
                {user ? (
                  <img 
                    src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name || 'User'}`} 
                    className="w-full h-full object-cover" 
                    alt="Current user" 
                  />
                ) : (
                  <Icon name="user" size={14} color="#fff" />
                )}
              </div>
              <input 
                placeholder={user ? "Add a hot take..." : "Log in to comment..."}
                value={commentText}
                readOnly={!user}
                onClick={() => { if (!user) router.push('/login'); }}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handlePostComment(); }}
                className="flex-1 border-none outline-none bg-transparent text-[15px] text-[#1a1c1c] dark:text-white placeholder-black/40 dark:placeholder-white/40 focus:outline-none focus:ring-0 leading-[22px] tracking-[-0.08px]"
              />
              <button 
                onClick={handlePostComment}
                disabled={submittingComment || !commentText.trim()}
                className="flex items-center justify-center p-1 active:scale-95 transition-transform disabled:opacity-40"
              >
                <Icon name="send" size={18} color="var(--red)" />
              </button>
            </div>
          </div>

          {comments.length > 0 ? (
            <div className="flex flex-col gap-4">
              {comments.map((comment) => (
                <div key={comment.id} className="p-4 rounded-2xl bg-[var(--bg-soft)] dark:bg-[#1C1C1C] border border-black/5 dark:border-white/5 transition-colors">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-[28px] h-[28px] rounded-full overflow-hidden border border-black/5 dark:border-white/10 shrink-0">
                      <img 
                        src={comment.author?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.author?.name || 'Anonymous'}`} 
                        className="w-full h-full object-cover" 
                        alt="Commenter" 
                      />
                    </div>
                    <div>
                      <span className="font-bold text-[12.5px] text-[#1a1c1c] dark:text-white">{comment.author?.name || 'Anonymous'}</span>
                      <span className="text-[10px] text-[var(--muted)] ml-2">
                        {formatRelative(comment.createdAt)}
                      </span>
                    </div>
                  </div>
                  <p className="text-[13.5px] text-slate-800 dark:text-gray-200 leading-relaxed pl-1 transition-colors">
                    {comment.body}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-[13px] text-[var(--muted)] py-6">Be the first to share your thoughts!</p>
          )}
        </div>
      </div>

      {/* Related */}
      <div className="mt-12 pt-6 border-t border-black/5 dark:border-white/5 transition-colors">
        <div className="epilogue font-semibold text-xl mb-3.5 text-center md:text-left text-[#1a1c1c] dark:text-white transition-colors">Related stories</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {related.map((r, i) => <ArticleRow key={r.id + i} article={r} onOpen={onOpen} />)}
        </div>
      </div>
    </div>
    
    {/* Mobile sticky comment bar (outside fade-in so fixed positioning works) */}
    <div className="fixed bottom-[calc(76px+env(safe-area-inset-bottom))] left-0 w-full px-4 z-40 md:hidden pointer-events-none">
      <div className="pointer-events-auto max-w-[760px] mx-auto flex items-center gap-3 h-[44px] rounded-full px-3 bg-[#D8D8D8]/[0.54] dark:bg-white/[0.15] backdrop-blur-[15px] shadow-[0_2px_10px_rgba(0,0,0,0.05)] dark:shadow-none transition-all duration-300">
        <div className="w-[28px] h-[28px] rounded-full overflow-hidden border border-black/5 dark:border-white/10 shrink-0 bg-[var(--red)] flex items-center justify-center">
          {user ? (
            <img 
              src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name || 'User'}`} 
              className="w-full h-full object-cover" 
              alt="Current user" 
            />
          ) : (
            <Icon name="user" size={14} color="#fff" />
          )}
        </div>
        <input 
          placeholder={user ? "Add a hot take..." : "Log in to comment..."}
          value={commentText}
          readOnly={!user}
          onClick={() => { if (!user) router.push('/login'); }}
          onChange={(e) => setCommentText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handlePostComment(); }}
          className="flex-1 border-none outline-none bg-transparent text-[15px] text-[#1a1c1c] dark:text-white placeholder-black/40 dark:placeholder-white/40 focus:outline-none focus:ring-0 leading-[22px] tracking-[-0.08px]"
        />
        <button 
          onClick={handlePostComment}
          disabled={submittingComment || !commentText.trim()}
          className="flex items-center justify-center p-1 active:scale-95 transition-transform disabled:opacity-40"
        >
          <Icon name="send" size={18} color="var(--red)" />
        </button>
      </div>
    </div>
    </>
  );
}
