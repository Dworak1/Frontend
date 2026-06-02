'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Icon } from "@/components/ui/Icon";
import { useTheme } from "@/components/providers/ThemeProvider";
import type { User, Category } from "@/lib/types/api";

function cleanCategoryName(name: string): string {
  if (!name) return '';
  // Remove Devanagari/Hindi/Marathi characters
  let cleaned = name.replace(/[\u0900-\u097F]/g, '');
  // Remove emojis and special symbol ranges
  cleaned = cleaned.replace(/[\u{1F300}-\u{1F6FF}\u{1F900}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E0}-\u{1F1FF}\u{1F000}-\u{1F9FF}]/gu, '');
  // Trim and remove duplicate spaces
  return cleaned.replace(/\s+/g, ' ').trim();
}

export function InterestsClient({ user: initialUser }: { user: User }) {
  const { isDarkMode } = useTheme();
  const router = useRouter();
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>(initialUser.interests || []);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Fetch categories on mount
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch('/api/categories');
        if (!res.ok) throw new Error('Failed to load categories');
        const body = await res.json();
        setCategories(body.data || []);
      } catch (err: any) {
        setError(err.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    }
    loadCategories();
  }, []);

  function toggleInterest(id: string) {
    setSuccess(false);
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch('/api/users/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interests: selectedIds }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error?.message ?? `Error ${res.status}`);
      }

      setSuccess(true);
      // Auto redirect back to profile page after 1.5 seconds
      setTimeout(() => {
        router.push('/profile');
        router.refresh();
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to save interests');
    } finally {
      setSaving(false);
    }
  }

  // Pre-defined modern neon/vibrant gradients for categories based on name
  const getGradient = (name: string, isSelected: boolean) => {
    if (!isSelected) {
      return isDarkMode 
        ? 'bg-[#1C1C1E] border border-[#333] hover:border-[#555]' 
        : 'bg-[#F4F4F5] border border-transparent hover:border-slate-300';
    }

    const n = name.toLowerCase();
    if (n.includes('politics') || n.includes('राजकीय')) {
      return 'bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-red-500/20';
    }
    if (n.includes('sports') || n.includes('क्रीडा')) {
      return 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/20';
    }
    if (n.includes('entertainment') || n.includes('मनोरंजन')) {
      return 'bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-purple-500/20';
    }
    if (n.includes('business') || n.includes('व्यापार')) {
      return 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/20';
    }
    if (n.includes('technology') || n.includes('तंत्रज्ञान')) {
      return 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-cyan-500/20';
    }
    if (n.includes('health') || n.includes('आरोग्य')) {
      return 'bg-gradient-to-br from-pink-500 to-rose-500 text-white shadow-pink-500/20';
    }
    if (n.includes('crime') || n.includes('गुन्हेगारी')) {
      return 'bg-gradient-to-br from-amber-600 to-red-700 text-white shadow-amber-600/20';
    }
    if (n.includes('agriculture') || n.includes('कृषी')) {
      return 'bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-green-500/20';
    }
    
    return 'bg-gradient-to-br from-[#E31B23] to-[#FF454B] text-white shadow-red-500/20';
  };



  return (
    <div className={`min-h-screen pb-32 transition-colors duration-300 ${
      isDarkMode ? 'bg-black text-white' : 'bg-white text-[#1a1c1c]'
    }`}>
      {/* Header */}
      <header className={`sticky top-0 z-40 backdrop-blur-md border-b px-6 py-4 flex items-center justify-between transition-colors ${
        isDarkMode ? 'bg-black/80 border-[#333]' : 'bg-white/80 border-[#EAEAEA]'
      }`}>
        <div className="flex items-center gap-3">
          <Link 
            href="/profile" 
            className={`p-2 rounded-full transition-colors ${
              isDarkMode ? 'hover:bg-white/10 text-white' : 'hover:bg-black/5 text-[#1a1c1c]'
            }`}
          >
            <Icon name="arrow-left" size={20} color="currentColor" stroke={2.5} />
          </Link>
          <h1 className={`epilogue font-black text-[20px] ${isDarkMode ? 'text-white' : 'text-[#1a1c1c]'}`}>
            Manage Interests
          </h1>
        </div>
      </header>

      <div className="max-w-[600px] mx-auto px-6 pt-6">
        <p className={`text-[14px] leading-relaxed mb-6 ${
          isDarkMode ? 'text-[#888]' : 'text-[#555]'
        }`}>
          Select your favorite topics to personalize your feed. We will prioritize articles from these categories in your feed.
        </p>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-8 h-8 rounded-full border-4 border-[#E31B23]/25 border-t-[#E31B23] animate-spin" />
            <span className={`text-[12px] ${isDarkMode ? 'text-[#555]' : 'text-[#999]'}`}>Loading topics…</span>
          </div>
        ) : error ? (
          <div className={`p-4 rounded-2xl border text-center ${
            isDarkMode ? 'bg-red-950/20 border-red-900/50 text-red-400' : 'bg-red-50 border-red-100 text-red-600'
          }`}>
            <p className="text-[14px] font-medium">{error}</p>
            <button 
              onClick={() => router.refresh()} 
              className="mt-3 text-[12px] font-bold underline hover:no-underline"
            >
              Try Again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5">
            {categories.map((cat) => {
              const isSelected = selectedIds.includes(cat.id);

              return (
                <button
                  key={cat.id}
                  onClick={() => toggleInterest(cat.id)}
                  className={`flex flex-row items-center gap-3 px-5 py-4 rounded-3xl text-left transition-all duration-300 relative overflow-hidden select-none active:scale-[0.97] group shadow-sm w-full h-[58px] ${
                    getGradient(cat.nameEn, isSelected)
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all duration-300 shrink-0 ${
                    isSelected 
                      ? 'bg-white border-transparent scale-110 shadow-md' 
                      : isDarkMode ? 'border-[#444] bg-black/20' : 'border-slate-300 bg-white/50'
                  }`}>
                    {isSelected && (
                      <Icon name="check" size={12} color="#E31B23" stroke={3} />
                    )}
                  </div>

                  <span className={`font-bold text-[14.5px] leading-tight transition-colors ${
                    isSelected ? 'text-white' : isDarkMode ? 'text-white' : 'text-[#1a1c1c]'
                  }`}>
                    {cleanCategoryName(cat.nameEn)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Sticky Save Button Container — sits on top of bottom nav bar and moved up */}
      <div className={`fixed bottom-0 left-0 right-0 p-6 z-[10000] border-t backdrop-blur-lg flex justify-center transition-colors shadow-2xl ${
        isDarkMode ? 'bg-black/95 border-[#222]' : 'bg-white/95 border-[#EAEAEA]'
      }`} style={{ paddingBottom: 'calc(28px + env(safe-area-inset-bottom))' }}>
        <div className="w-full max-w-[600px] flex flex-col gap-2">
          {success && (
            <p className="text-center text-[13px] font-bold text-emerald-500 animate-pulse flex items-center justify-center gap-1.5 mb-1">
              Preferences saved! Redirecting...
            </p>
          )}
          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="w-full h-[52px] rounded-full bg-[#E31B23] text-white font-bold text-[15px] flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60 shadow-lg hover:bg-[#ff2f38]"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                <span>Saving Preferences…</span>
              </>
            ) : (
              <span>Save Preferences</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
