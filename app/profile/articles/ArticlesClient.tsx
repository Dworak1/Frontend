'use client';

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { useTheme } from "@/components/providers/ThemeProvider";
import { formatRelative, formatNumber } from "@/lib/utils/format";
import type { Article, Category, User } from "@/lib/types/api";

interface ArticlesClientProps {
  user: User;
  initialArticles: Article[];
  categories: Category[];
}

function pickTranslation(article: Article) {
  return (
    article.translations.en ??
    article.translations[article.originalLang] ??
    Object.values(article.translations)[0]
  );
}

// Custom Premium Eye SVG for View Metrics
function EyeIcon({ className, size = 14 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function ArticlesClient({ user, initialArticles = [], categories = [] }: ArticlesClientProps) {
  const { isDarkMode } = useTheme();
  const [activeTab, setActiveTab] = useState<"all" | "approved" | "pending" | "rejected">("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Map categoryId -> category object for instant lookups
  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    (categories || []).forEach((cat) => {
      if (cat && cat.id) map.set(cat.id, cat);
    });
    return map;
  }, [categories]);

  // Handle Search and Filter logic
  const filteredArticles = useMemo(() => {
    return initialArticles.filter((article) => {
      // 1. Status Filter
      if (activeTab === "approved" && article.status !== "approved") return false;
      if (activeTab === "pending" && article.status !== "pending") return false;
      if (activeTab === "rejected" && article.status !== "rejected") return false;

      // 2. Search Filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const tr = pickTranslation(article);
        const titleMatch = tr?.title?.toLowerCase().includes(query) ?? false;
        const briefMatch = tr?.brief?.toLowerCase().includes(query) ?? false;
        const tagsMatch = article.tags?.some((tag) => tag.toLowerCase().includes(query)) ?? false;
        return titleMatch || briefMatch || tagsMatch;
      }

      return true;
    });
  }, [initialArticles, activeTab, searchQuery]);

  // Statistics counters
  const stats = useMemo(() => {
    const total = initialArticles.length;
    const approved = initialArticles.filter((a) => a.status === "approved").length;
    const pending = initialArticles.filter((a) => a.status === "pending").length;
    const rejected = initialArticles.filter((a) => a.status === "rejected").length;
    return { total, approved, pending, rejected };
  }, [initialArticles]);

  return (
    <div
      className={`min-h-screen pb-24 transition-colors duration-300 ${
        isDarkMode ? "bg-black text-white" : "bg-[#F8F9FA] text-[#1A1C1C]"
      }`}
    >
      {/* Dynamic Sticky Header */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-md border-b px-6 py-4 flex items-center justify-between transition-colors ${
          isDarkMode ? "bg-black/80 border-[#222]" : "bg-white/80 border-[#EAEAEA]"
        }`}
      >
        <div className="flex items-center gap-3">
          <Link
            href="/profile"
            className={`p-2 rounded-full transition-all duration-200 ${
              isDarkMode ? "hover:bg-white/10 text-white" : "hover:bg-black/5 text-[#1a1c1c]"
            }`}
          >
            <Icon name="arrow-left" size={20} color="currentColor" stroke={2.5} />
          </Link>
          <div className="flex flex-col">
            <h1 className="epilogue font-black text-[20px] leading-tight">Your Articles</h1>
            <p className={`text-[11px] font-medium ${isDarkMode ? "text-gray-400" : "text-slate-500"}`}>
              {stats.total} {stats.total === 1 ? "article" : "articles"} published by you
            </p>
          </div>
        </div>

        {/* CTA to submit new article */}
        <Link
          href="/post"
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#E31B23] hover:bg-[#ff2f38] text-white text-[13px] font-bold shadow-lg shadow-red-500/10 transition-all active:scale-[0.97]"
        >
          <Icon name="plus" size={14} color="#FFF" stroke={3} />
          <span>Write</span>
        </Link>
      </header>

      <div className="max-w-[760px] mx-auto px-6 pt-6">
        
        {/* Dynamic Search Box */}
        <div className="relative mb-6">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your articles by title, brief or tag..."
            className={`w-full rounded-2xl pl-11 pr-10 py-3.5 text-[14px] font-medium outline-none border transition-all duration-300 ${
              isDarkMode
                ? "bg-[#121212] border-[#222] text-white placeholder:text-[#555] focus:border-[#E31B23] focus:bg-[#1A1A1A]"
                : "bg-white border-slate-200 text-[#1a1c1c] placeholder:text-[#888] focus:border-[#E31B23] focus:shadow-md"
            }`}
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
            <Icon name="search-nav" size={16} color={isDarkMode ? "#FFF" : "#000"} />
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className={`absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full ${
                isDarkMode ? "hover:bg-white/10" : "hover:bg-black/5"
              }`}
            >
              <Icon name="close" size={12} color="currentColor" stroke={3} />
            </button>
          )}
        </div>

        {/* Tab Filters */}
        <div className="flex border-b border-slate-200 dark:border-[#222] mb-6 overflow-x-auto gap-6 no-scrollbar shrink-0 select-none">
          {[
            { id: "all", label: "All", count: stats.total },
            { id: "approved", label: "Approved", count: stats.approved },
            { id: "pending", label: "Pending", count: stats.pending },
            { id: "rejected", label: "Rejected", count: stats.rejected },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`pb-3.5 relative text-[14px] font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  isActive
                    ? "text-[#E31B23]"
                    : isDarkMode
                    ? "text-[#888] hover:text-white"
                    : "text-[#555] hover:text-black"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                    isActive
                      ? "bg-[#E31B23]/10 text-[#E31B23]"
                      : isDarkMode
                      ? "bg-[#1E1E1E] text-[#888]"
                      : "bg-[#EAEAEA] text-[#666]"
                  }`}
                >
                  {tab.count}
                </span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#E31B23] rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredArticles.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-20 px-4">
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center mb-5 ${
                isDarkMode ? "bg-[#1C1C1E]" : "bg-white shadow-sm"
              }`}
            >
              <Icon name="book" size={28} color="#E31B23" stroke={1.5} />
            </div>
            <h3 className="epilogue font-bold text-[18px] mb-2">No Articles Found</h3>
            <p className={`text-[13px] max-w-[320px] leading-relaxed mb-6 ${
              isDarkMode ? "text-gray-400" : "text-slate-500"
            }`}>
              {searchQuery
                ? "We couldn't find any articles matching your search criteria. Try a different search."
                : activeTab === "all"
                ? "You haven't submitted any articles yet. Begin sharing stories with your community today!"
                : `You don't have any articles in the "${activeTab}" status currently.`}
            </p>
            {!searchQuery && activeTab === "all" && (
              <Link
                href="/post"
                className="px-6 h-[46px] rounded-full bg-[#E31B23] hover:bg-[#ff2f38] text-white font-bold text-[14px] flex items-center justify-center transition-all active:scale-[0.98] shadow-md shadow-red-500/10"
              >
                Create Your First Article
              </Link>
            )}
          </div>
        ) : (
          /* Responsive Article Cards List */
          <div className="flex flex-col gap-4">
            {filteredArticles.map((article) => {
              const tr = pickTranslation(article);
              const cover = article.coverImage || article.media[0];
              const category = categoryMap.get(article.categoryId);
              
              if (!tr) return null;

              // Render Clean Lang Text
              const langLabel = 
                article.originalLang === "mr" ? "Marathi" : 
                article.originalLang === "en" ? "English" : 
                article.originalLang === "hi" ? "Hindi" : article.originalLang;

              const isImage = cover && (!('type' in cover) || cover.type === "image");

              return (
                <div
                  key={article.id}
                  className={`group flex flex-col rounded-3xl border overflow-hidden transition-all duration-300 shadow-sm hover:shadow-md hover:scale-[1.005] ${
                    isDarkMode
                      ? "bg-[#121212] border-[#222] hover:border-[#444]"
                      : "bg-white border-slate-200/80 hover:border-slate-300"
                  }`}
                >
                  <div className="flex flex-col md:flex-row min-h-[140px]">
                    
                    {/* Cover media section */}
                    <div className="relative w-full md:w-[200px] aspect-[16/9] md:aspect-auto md:h-auto bg-slate-100 dark:bg-[#1C1C1E] shrink-0 overflow-hidden">
                      {isImage ? (
                        <Image
                          src={cover.url}
                          alt={tr.title}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 768px) 100vw, 200px"
                        />
                      ) : (
                        // Colorful Premium Placeholder Gradient
                        <div className="w-full h-full bg-gradient-to-br from-red-500/10 via-rose-500/5 to-transparent flex items-center justify-center">
                          <Icon name="image" size={32} color={isDarkMode ? "#333" : "#DDD"} />
                        </div>
                      )}
                      
                      {/* Language overlay badge */}
                      <span className="absolute left-3 bottom-3 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/60 text-white backdrop-blur-xs select-none">
                        {langLabel}
                      </span>

                      {/* Breaking news badge overlay */}
                      {article.isBreakingNews && (
                        <span className="absolute left-3 top-3 text-[9px] font-black tracking-widest uppercase bg-[#E31B23] text-white px-2 py-0.5 rounded-md flex items-center gap-1 animate-pulse">
                          <Icon name="zap" size={8} color="#FFF" stroke={3} />
                          <span>Breaking</span>
                        </span>
                      )}
                    </div>

                    {/* Card text details */}
                    <div className="flex-1 p-5 flex flex-col justify-between">
                      <div>
                        {/* Upper category and status row */}
                        <div className="flex items-center justify-between gap-4 mb-2">
                          <span className="text-[11px] font-black uppercase tracking-widest text-[#E31B23]">
                            {category?.nameEn ? category.nameEn : "General"}
                          </span>
                          
                          {/* Dynamic status badges */}
                          {article.status === "approved" && (
                            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-500 dark:bg-emerald-500/5">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                              <span>Approved</span>
                            </span>
                          )}
                          {article.status === "pending" && (
                            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-500 dark:bg-amber-500/5">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                              <span>Pending</span>
                            </span>
                          )}
                          {article.status === "rejected" && (
                            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-500 dark:bg-rose-500/5">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
                              <span>Rejected</span>
                            </span>
                          )}
                          {article.status === "shadow_banned" && (
                            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-gray-500/10 text-gray-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                              <span>Blocked</span>
                            </span>
                          )}
                        </div>

                        {/* Title & brief description */}
                        <h2 className={`epilogue font-bold text-[16px] md:text-[17px] leading-snug mb-1.5 group-hover:text-[#E31B23] transition-colors ${
                          isDarkMode ? "text-white" : "text-[#1A1C1C]"
                        }`}>
                          {tr.title}
                        </h2>
                        {tr.brief && (
                          <p className={`text-[12.5px] line-clamp-2 mb-3 leading-relaxed ${
                            isDarkMode ? "text-gray-400" : "text-slate-600"
                          }`}>
                            {tr.brief}
                          </p>
                        )}
                      </div>

                      {/* Footer Metrics Row */}
                      <div className="flex items-center justify-between border-t border-slate-100 dark:border-[#1E1E1E] pt-3.5 mt-2 text-[11px] font-semibold text-slate-400 dark:text-gray-500">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <EyeIcon size={12} className="opacity-80" />
                            <span>{formatNumber(article.viewCount ?? 0)}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <Icon name="thumbs-up" size={11} color="currentColor" />
                            <span>{formatNumber(article.likeCount ?? 0)}</span>
                          </span>
                          {article.dislikeCount > 0 && (
                            <span className="flex items-center gap-1">
                              <Icon name="thumbs-down" size={11} color="currentColor" />
                              <span>{formatNumber(article.dislikeCount ?? 0)}</span>
                            </span>
                          )}
                        </div>
                        
                        <span>{formatRelative(article.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Rejection Reason Alert Drawer */}
                  {article.status === "rejected" && article.rejectionReason && (
                    <div className="px-5 py-3.5 bg-rose-500/10 border-t border-rose-500/25 flex flex-col gap-1 text-[12px]">
                      <div className="flex items-center gap-1.5 font-bold text-rose-500">
                        <Icon name="bell" size={13} color="currentColor" />
                        <span>Moderator Feedback</span>
                      </div>
                      <p className={`font-medium italic leading-relaxed ${
                        isDarkMode ? "text-rose-200" : "text-rose-700"
                      }`}>
                        "{article.rejectionReason}"
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
