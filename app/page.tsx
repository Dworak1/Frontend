'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { 
  TopStoriesCard, 
  MostRecentCard, 
  LocalStoriesCard, 
  TopicTile 
} from '@/components/article/HomeWidgets';
import { MobileFeedCard } from '@/components/article/MobileFeedCard';
import { SOURCES } from '@/lib/mock-data';
import { formatRelative } from '@/lib/utils/format';

interface DbArticle {
  id: string;
  clusterId: string;
  authorId: string;
  originalLang: string;
  categoryId: string;
  translations: {
    en?: { title: string; subtitle: string; brief: string; body: string };
    mr?: { title: string; subtitle: string; brief: string; body: string };
    hi?: { title: string; subtitle: string; brief: string; body: string };
  };
  coverImage?: { url: string; key: string };
  media: { url: string; type: string; key: string }[];
  tags: string[];
  status: string;
  likeCount: number;
  viewCount: number;
  createdAt: string;
  approvedAt?: string;
  author?: {
    id: string;
    name: string | null;
    role: string;
    avatar: string | null;
  };
}

interface Category {
  id: string;
  nameEn: string;
}

export default function HomePage() {
  const router = useRouter();
  const [feedArticles, setFeedArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [weather, setWeather] = useState<{
    city: string;
    temp: number | null;
    tempMax: number | null;
    tempMin: number | null;
    icon: string;
  }>({
    city: 'Mumbai',
    temp: 32,
    tempMax: 35,
    tempMin: 27,
    icon: '🌤️',
  });

  useEffect(() => {
    async function fetchWeather(lat: number, lon: number, cityName?: string) {
      try {
        const weatherRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
        );
        if (!weatherRes.ok) throw new Error('Weather API error');
        const weatherData = await weatherRes.json();
        
        const currentTemp = Math.round(weatherData.current.temperature_2m);
        const maxTemp = Math.round(weatherData.daily.temperature_2m_max[0]);
        const minTemp = Math.round(weatherData.daily.temperature_2m_min[0]);
        const code = weatherData.current.weather_code;

        let icon = '🌤️';
        if (code === 0) icon = '☀️';
        else if ([1, 2, 3].includes(code)) icon = '🌤️';
        else if ([45, 48].includes(code)) icon = '🌫️';
        else if ([51, 53, 55, 56, 57].includes(code)) icon = '🌧️';
        else if ([61, 63, 65, 66, 67].includes(code)) icon = '🌧️';
        else if ([71, 73, 75, 77].includes(code)) icon = '❄️';
        else if ([80, 81, 82].includes(code)) icon = '🌦️';
        else if ([85, 86].includes(code)) icon = '❄️';
        else if ([95, 96, 99].includes(code)) icon = '⛈️';

        let resolvedCity = cityName;
        if (!resolvedCity) {
          try {
            const geoRes = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
            );
            if (geoRes.ok) {
              const geoData = await geoRes.json();
              resolvedCity = geoData.city || geoData.locality || geoData.principalSubdivision || 'Mumbai';
              if (resolvedCity && resolvedCity.toLowerCase() === 'bhimunipatnam') {
                resolvedCity = 'Bheemunipatnam';
              }
            }
          } catch (e) {
            console.error('Geo geocode error:', e);
            resolvedCity = 'Mumbai';
          }
        }

        setWeather({
          city: resolvedCity || 'Mumbai',
          temp: currentTemp,
          tempMax: maxTemp,
          tempMin: minTemp,
          icon,
        });
      } catch (err) {
        console.error('Failed to fetch weather:', err);
      }
    }

    const defaultLat = 19.0760;
    const defaultLon = 72.8777;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          fetchWeather(latitude, longitude);
        },
        (err) => {
          console.warn('Geolocation denied, using Mumbai fallback:', err);
          fetchWeather(defaultLat, defaultLon, 'Mumbai');
        },
        { timeout: 8000 }
      );
    } else {
      fetchWeather(defaultLat, defaultLon, 'Mumbai');
    }
  }, []);

  useEffect(() => {
    async function fetchFeed() {
      try {
        const catRes = await fetch('/api/categories');
        const catBody = catRes.ok ? await catRes.json() : { data: [] };
        const cats = Array.isArray(catBody.data) ? catBody.data : [];
        setAllCategories(cats);

        const feedRes = await fetch('/api/feed');
        if (!feedRes.ok) throw new Error('Failed to load news feed');
        const body = await feedRes.json();
        const rawArticles = (body.data || []).filter((x: any) => x._type !== 'ad') as DbArticle[];

        const categoryMap = new Map(cats.map((c: Category) => [c.id, c.nameEn]));

        const mapped = rawArticles.map((art, index) => {
          const tr = art.translations.en || art.translations.mr || art.translations.hi || Object.values(art.translations)[0] || {};
          const categoryName = art.categoryId ? (categoryMap.get(art.categoryId) || 'General') : 'General';
          return {
            id: art.id,
            src: 'tmn',
            cover: art.coverImage?.url || art.media?.[0]?.url || 'https://images.unsplash.com/photo-1555848962-6e79363ec58f',
            title: tr.title || 'Untitled Story',
            excerpt: tr.brief || 'Read the full story on TMN News...',
            body: tr.body || '',
            time: formatRelative(art.approvedAt || art.createdAt),
            author: art.author?.name || 'Staff Writer',
            tag: art.tags?.[0] || 'TRENDING',
            cat: categoryName,
            likes: String(art.likeCount || 0),
            comments: (art as any).commentCount || 0,
            original: art
          };
        });

        setFeedArticles(mapped);
      } catch (err: any) {
        console.error('Feed error:', err);
        setError(err.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    }
    fetchFeed();
  }, []);

  const groups = useMemo(() => {
    // Create groups for all categories from database, even if empty
    const grouped: Record<string, any[]> = {};

    // Initialize all categories
    allCategories.forEach(cat => {
      grouped[cat.nameEn] = [];
    });

    // Add articles to their respective categories
    feedArticles.forEach(article => {
      if (grouped[article.cat] && grouped[article.cat].length < 4) {
        grouped[article.cat].push(article);
      }
    });

    return grouped;
  }, [feedArticles, allCategories]);

  const onOpen = (article: any) => {
    router.push(`/article/${article.id}`);
  };

  const onCategory = (cat: string) => {
    router.push(`/category/${cat.toLowerCase()}`);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-3 min-h-screen bg-white dark:bg-black">
        <div className="w-10 h-10 rounded-full border-4 border-[#E31B23]/25 border-t-[#E31B23] animate-spin" />
        <span className="text-[13px] text-gray-500 font-medium">Loading latest news briefing…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-4 min-h-screen bg-white dark:bg-black px-6 text-center">
        <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/30 flex items-center justify-center text-[var(--red)]">
          <Icon name="bell" size={24} />
        </div>
        <div className="max-w-[400px]">
          <h2 className="text-[18px] font-bold mb-2">Failed to load news briefing</h2>
          <p className="text-[13px] text-gray-500">{error}</p>
        </div>
        <button 
          onClick={() => window.location.reload()} 
          className="px-6 py-2.5 rounded-full bg-[#E31B23] text-white font-bold text-[14px] shadow-md hover:opacity-90 active:scale-95 transition-all"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Vertical Feed (< 768px) */}
      <div className="block md:hidden w-full bg-white dark:bg-black pb-4 transition-colors duration-300">
        {feedArticles.map((article) => (
          <MobileFeedCard key={article.id} article={article} onOpen={onOpen} />
        ))}
      </div>

      {/* Desktop Dashboard (>= 768px) */}
      <div className="hidden md:block fade-in pt-6 px-14 max-w-[1280px] mx-auto relative overflow-x-visible">
        {/* premium background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120%] h-[500px] bg-[radial-gradient(ellipse_at_top,rgba(112,0,255,0.08),rgba(255,0,92,0.05),transparent_70%)] pointer-events-none -z-10" />

        {/* briefing header */}
        <div className="flex items-start justify-between mb-[18px]">
          <div className="transition-colors">
            <div className="epilogue font-extrabold text-[26px] text-[#1a1c1c] dark:text-white transition-colors">Your briefing</div>
            <div className="text-[12px] text-[#1a1c1c] dark:text-white/60 mt-1.5 transition-colors">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
            </div>
          </div>
          <div className="flex items-center gap-2.5 py-2 px-3.5 bg-[#ECECEC]/50 dark:bg-white/10 rounded-[14px] transition-colors">
            <div className="text-[22px]">{weather.icon}</div>
            <div>
              <div className="text-[10.5px] text-black/55 dark:text-white/50 font-medium transition-colors">{weather.city}</div>
              <div className="text-[17px] font-bold leading-none text-[#1a1c1c] dark:text-white transition-colors">
                {weather.temp}°C <span className="text-black/45 dark:text-white/40 text-[14px] font-medium ml-1">{weather.tempMin}°C</span>
              </div>
            </div>
          </div>
        </div>

        {/* top stories + most recent */}
        <div className="grid grid-cols-1 xl:grid-cols-[1.55fr_1fr] gap-[18px] mb-[18px]">
          <TopStoriesCard 
            articles={feedArticles.slice(0, 5)} 
            onOpen={onOpen} 
            onAction={() => router.push('/category/top-stories')} 
          />
          <MostRecentCard 
            articles={feedArticles.slice(0, 5)} 
            onOpen={onOpen} 
            onAction={() => router.push('/category/most-recent')} 
          />
        </div>

        <div className="mb-[18px]">
          <LocalStoriesCard 
            articles={feedArticles.slice(0, 6)} 
            onOpen={onOpen} 
            onAction={() => router.push('/category/local-stories')} 
          />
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
