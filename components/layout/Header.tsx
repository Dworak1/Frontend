'use client';

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { CATEGORIES } from "@/lib/mock-data";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useAuthStore } from "@/lib/stores/authStore";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isDarkMode, toggleTheme } = useTheme();
  const [searchValue, setSearchValue] = useState("");
  const user = useAuthStore(s => s.user);

  const isArticlePage = pathname.startsWith('/article/');
  const articleId = isArticlePage ? pathname.split('/article/')[1] : null;
  const [bookmarked, setBookmarked] = useState(false);
  const [breakingNews, setBreakingNews] = useState<any[]>([]);

  useEffect(() => {
    async function fetchBreaking() {
      try {
        const res = await fetch('/api/feed');
        if (res.ok) {
          const body = await res.json();
          setBreakingNews(body.breakingNews || []);
        }
      } catch (err) {
        console.error("Failed to load breaking news for ticker:", err);
      }
    }
    fetchBreaking();
  }, []);

  useEffect(() => {
    if (!user || !articleId) return;

    async function checkSavedState() {
      try {
        const res = await fetch('/api/bookmarks');
        if (res.ok) {
          const body = await res.json();
          const savedList = body.data || [];
          const isSaved = savedList.some((b: any) => b.articleId === articleId || b.id === articleId);
          setBookmarked(isSaved);
        }
      } catch (err) {
        console.error("Failed to check saved state:", err);
      }
    }
    checkSavedState();
  }, [articleId, user?.id]);

  const handleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      router.push('/login');
      return;
    }

    const nextBookmarked = !bookmarked;
    setBookmarked(nextBookmarked);

    try {
      const res = await fetch(`/api/bookmarks/${articleId}`, {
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

  const isActive = (path: string) => pathname === path;
  
  const viewMode = searchParams?.get('view') || 'list';

  const toggleBookmarksView = () => {
    const nextView = viewMode === 'list' ? 'feed' : 'list';
    router.replace(`${pathname}?view=${nextView}`, { scroll: false });
  };

  const handleProtectedAction = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (!user) {
      e.preventDefault();
      router.push('/login');
    }
  };

  const tabs = [
    { key: '/', label: 'Home', icon: 'home' },
    { key: '/foryou', label: 'For you', icon: 'heart', protected: true },
    { key: '/bookmarks', label: 'Saved', icon: 'bookmark', protected: true },
  ];

  return (
    <>
      {/* Mobile Custom Premium Article Header */}
      {isArticlePage && (
        <header className="md:hidden sticky top-0 z-40 bg-white dark:bg-black border-b border-black/5 dark:border-white/5 px-4 py-3 flex items-center justify-between transition-colors duration-300">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => router.back()} 
              className="w-10 h-10 rounded-full bg-black/[0.06] dark:bg-white/10 flex items-center justify-center active:scale-95 transition-transform"
            >
              <Icon name="arrow-left" size={18} color="currentColor" stroke={2.5} />
            </button>
            <div className="flex items-center">
              <img
                src="/Logo.png" 
                alt="TMN Logo"
                className="h-[28px] w-auto"
              />
            </div>
          </div>
          <button 
            onClick={handleBookmark} 
            className="w-10 h-10 flex items-center justify-center active:scale-95 transition-transform"
          >
            <Icon 
              name={bookmarked ? "bookmark-fill" : "bookmark"} 
              size={22} 
              color="var(--red)" 
            />
          </button>
        </header>
      )}

      <header className={`${isArticlePage ? 'hidden md:block md:sticky md:top-0' : 'md:sticky md:top-0'} z-40 bg-white/80 dark:bg-black/90 backdrop-blur-xl border-b border-black/5 dark:border-white/5 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] dark:shadow-none transition-colors duration-300`}>
        {/* background gradient accent */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#7000FF]/5 via-[#FF005C]/5 to-[#FF8A00]/5 dark:opacity-20 pointer-events-none transition-opacity duration-300" />
      
      {/* Upper Row: Title/Logo + Icons */}
      <div className="container-wide flex items-center justify-between gap-4 py-4 md:py-3.5 pb-3 md:pb-1.5 relative z-10">
        <div className="flex-1 flex items-center">
          {pathname === '/bookmarks' ? (
            <span className="text-[26px] font-black text-[#1a1c1c] dark:text-white transition-colors duration-300 epilogue">Your Saves</span>
          ) : (
            <Link href="/" className="flex items-center shrink-0">
              <div className="transition-colors duration-300">
                <img
                  src="/Logo.png" 
                  alt="TMN Logo"
                  className="h-[32px] md:h-[42px] w-auto"
                />
              </div>
            </Link>
          )}
        </div>

        {/* Desktop Search - hidden on mobile */}
        {pathname !== '/post' && (
          <div className="hidden md:flex flex-[2] justify-center px-4">
            <div className="w-full max-w-[460px] h-10 rounded-full bg-[#ECECEC]/60 dark:bg-white/10 flex items-center gap-2.5 px-4 transition-colors">
              <Icon name="search" size={15} color="var(--red)" />
              <input
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search"
                className="flex-1 bg-transparent border-none outline-none text-[13.5px] text-[#1a1c1c] dark:text-white placeholder:text-black/40 dark:placeholder:text-white/40"
              />
              <Icon name="mic" size={15} color="var(--red)" />
            </div>
          </div>
        )}

        {/* Right Actions (Mobile & Desktop) */}
        <div className="flex items-center gap-4 md:gap-3.5">
          {/* Desktop Globe */}
          <button className="hidden sm:flex items-center gap-1.5 py-1.5 px-3 rounded-full border border-[#ECECEC] dark:border-white/10 text-[11px] md:text-[12px] font-medium transition-colors">
            <Icon name="globe" size={13} color="var(--red)" />
            <span className="text-[var(--red)]">English</span>
          </button>
          
          {/* Mobile/Desktop Icons: Edit, Bell, Menu */}
          {pathname !== '/post' && (
            <div className="flex items-center gap-4 md:gap-5">
              <Link href="/post" onClick={(e) => handleProtectedAction(e, '/post')} title="Publish" className="active:scale-90 transition-transform">
                <Icon name="edit" size={22} color="var(--red)" stroke={1.5} />
              </Link>
              <Link href="/notifications" onClick={(e) => handleProtectedAction(e, '/notifications')} title="Notifications" className="active:scale-90 transition-transform">
                <Icon name="bell" size={22} color="var(--red)" stroke={1.5} />
              </Link>
            </div>
          )}

          {/* Desktop Profile - hidden on mobile */}
          <div className="hidden md:flex items-center gap-3.5 ml-2">
            {user ? (
              <Link href="/profile" className="w-8 h-8 rounded-full overflow-hidden border-[1.5px] border-[var(--red)]">
                <img
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name || user.phone || 'User'}`}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              </Link>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login?mode=login" className="text-[13px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[var(--red)] dark:hover:text-[var(--red)] transition-colors px-2 py-1">
                  Log In
                </Link>
                <Link href="/login?mode=signup" className="text-[13px] font-bold bg-[var(--red)] text-white px-4 py-2 rounded-full hover:opacity-90 transition-opacity">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>



      {/* lower row: tabs + categories - hidden on mobile as it moves to bottom nav */}
      {!['/login', '/post'].includes(pathname) && (
        <div className="container-wide hidden md:flex items-center gap-3.5 py-2 pb-3.5 overflow-hidden">
          <div className="flex gap-1 items-center px-4 md:px-0">
            {tabs.map((t) => {
              const active = isActive(t.key);
              return (
                <Link
                  key={t.key}
                  href={t.key}
                  onClick={(e) => t.protected ? handleProtectedAction(e, t.key) : undefined}
                  className={`flex items-center gap-1.5 py-1.5 px-2.5 md:px-3 rounded-full transition-colors ${active
                    ? 'md:bg-[#FFEFF1] dark:md:bg-white/10 text-[var(--red)] font-semibold'
                    : 'bg-transparent text-[#1a1c1c] dark:text-white font-medium hover:bg-black/5 dark:hover:bg-white/5'
                    } text-[13px] whitespace-nowrap`}
                >
                  <Icon
                    name={active && t.icon === 'heart' ? 'heart-fill' : active && t.icon === 'bookmark' ? 'bookmark-fill' : t.icon}
                    size={active ? 18 : 17} 
                    color={active ? 'var(--red)' : (isDarkMode ? 'white' : '#1a1c1c')}
                  />
                  <span className="hidden md:inline">{t.label}</span>
                </Link>
              );
            })}
          </div>
          <div className="w-[1px] h-[26px] bg-black/10 dark:bg-white/10 mx-1 md:mx-2 shrink-0 transition-colors" />
          <div className="scroll-x flex-1 flex gap-2 pl-1 pr-4 md:pr-0">
            {CATEGORIES.map((c) => {
              const slug = c.toLowerCase().replace(/\s+/g, '-');
              const active = pathname === `/category/${slug}`;
              return (
                <Link
                  key={c}
                  href={`/category/${slug}`}
                  className={`py-1.5 px-4 rounded-full text-[12.5px] font-semibold whitespace-nowrap flex-shrink-0 transition-all ${
                    active
                      ? 'bg-[var(--red)] text-white shadow-sm'
                      : 'bg-black/5 dark:bg-[#333333] text-[#1a1c1c] dark:text-white hover:bg-black/10 dark:hover:bg-white/10'
                  }`}
                >
                  {c}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>

      {/* Floating Mobile Search Bar - Extracted to stick independently on Search/Bookmarks pages */}
      {!['/', '/login', '/post', '/notifications'].includes(pathname) && !pathname.startsWith('/profile') && !pathname.startsWith('/article') && !pathname.startsWith('/category') && (
        <div className="md:hidden sticky top-0 z-50 pt-4 pb-3 px-4 flex items-center gap-3 pointer-events-none">
          <div className="flex-1 flex items-center bg-[#D8D8D8]/[0.54] backdrop-blur-[15px] rounded-full px-[11px] h-[44px] transition-colors duration-300 pointer-events-auto shadow-[0_2px_10px_rgba(0,0,0,0.05)] dark:shadow-none">
            <Icon name="search" size={18} color="#C41F1C" stroke={2.5} className="mr-2" />
            <input 
              type="text" 
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search" 
              className="flex-1 bg-transparent border-none outline-none text-[17px] text-[#727272] dark:text-[#727272] placeholder-[#727272] dark:placeholder-[#727272] mix-blend-plus-darker leading-[22px] tracking-[-0.08px]"
            />
            <Icon name="mic" size={18} color="#C41F1C" />
          </div>
          {pathname === '/bookmarks' && (
            <button onClick={toggleBookmarksView} className="w-[44px] h-[44px] flex items-center justify-center bg-[#D8D8D8]/[0.54] backdrop-blur-[15px] rounded-full text-[#DB0D14] active:scale-95 transition-all duration-300 shrink-0 pointer-events-auto shadow-[0_2px_10px_rgba(0,0,0,0.05)] dark:shadow-none">
              <Icon name={viewMode === 'list' ? "grid-view" : "list-view"} size={22} />
            </button>
          )}
        </div>
      )}

      {/* Mobile News Ticker & Categories - Moved OUT of header so top header can scroll away on mobile */}
      {!['/search', '/bookmarks', '/login', '/post', '/notifications'].includes(pathname) && !pathname.startsWith('/profile') && !pathname.startsWith('/article') && !pathname.startsWith('/category') && (
        <>
          {breakingNews.length > 0 && (
            <div className="md:hidden sticky top-0 z-40 bg-[var(--red)] text-white text-[14px] font-medium py-2.5 overflow-hidden whitespace-nowrap flex items-center shadow-sm">
              <div className="animate-marquee inline-block">
                {breakingNews.map((art: any) => {
                  const tr = art.translations?.en || art.translations?.mr || art.translations?.hi || Object.values(art.translations || {})[0] || {};
                  return tr.title || 'Breaking News';
                }).join(' • ')}
              </div>
            </div>
          )}
          <div className="md:hidden scroll-x flex gap-2.5 py-3 px-4 bg-white dark:bg-black border-b border-black/5 dark:border-white/5 transition-colors duration-300 relative z-30">
            {CATEGORIES.map((c) => {
              const slug = c.toLowerCase().replace(/\s+/g, '-');
              const active = pathname === `/category/${slug}`;
              return (
                <Link
                  key={c}
                  href={`/category/${slug}`}
                  className={`py-1.5 px-4 rounded-full text-[10.5px] uppercase tracking-[0.05em] font-extrabold whitespace-nowrap flex-shrink-0 transition-all ${
                    active
                      ? 'bg-[var(--red)] text-white shadow-sm'
                      : 'bg-[#F2F2F2] dark:bg-[#333333] text-[#1a1c1c] dark:text-white hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {c}
                </Link>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}
