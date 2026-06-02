'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Icon } from "@/components/ui/Icon";
import { useTheme } from "@/components/providers/ThemeProvider";
import type { User } from "@/lib/types/api";
import { useAuthStore } from "@/lib/stores/authStore";

// ─── helpers ────────────────────────────────────────────────────────────────

function fmtNum(n: number | undefined | null): string {
  if (n === undefined || n === null) return '0';
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'k';
  return String(n);
}

/** Detects "lat,lng" strings and reverse-geocodes them to a city name via Nominatim */
async function resolveCity(location: string): Promise<string> {
  const trimmed = location.trim();
  // Match patterns like "17.736,83.338" or "-33.86,151.21"
  const coordPattern = /^(-?\d+\.?\d*),\s*(-?\d+\.?\d*)$/;
  const match = trimmed.match(coordPattern);
  if (!match) return trimmed; // Already a city name string

  const lat = match[1];
  const lng = match[2];
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=10`,
      { headers: { 'Accept-Language': 'en' } }
    );
    if (!res.ok) return trimmed;
    const data = await res.json();
    const addr = data?.address ?? {};
    // Try city > town > county > state in order of preference
    return (
      addr.city ||
      addr.town ||
      addr.municipality ||
      addr.county ||
      addr.state ||
      trimmed
    );
  } catch {
    return trimmed;
  }
}

// ─── Edit-Profile modal ──────────────────────────────────────────────────────

function EditProfileModal({
  user,
  isDarkMode,
  onClose,
  onSaved,
}: {
  user: User;
  isDarkMode: boolean;
  onClose: () => void;
  onSaved: (updated: Partial<User>) => void;
}) {
  const [name, setName] = useState(user.name ?? '');
  const [bio, setBio] = useState(user.bio ?? '');
  const [occupation, setOccupation] = useState(user.occupation ?? '');
  // Show a resolved city name in the input, not raw lat/lng
  const [location, setLocation] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // On open, resolve the raw location to a city name
  useEffect(() => {
    if (!user.location) { setLocation(''); return; }
    resolveCity(user.location).then(setLocation);
  }, [user.location]);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/users/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        // Save the plain city name so it's human-readable in DB going forward
        body: JSON.stringify({ name, bio, occupation, location }),
        credentials: 'include',
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error?.message ?? `Error ${res.status}`);
      }
      onSaved({ name, bio, occupation, location });
      onClose();
    } catch (e: any) {
      setError(e.message ?? 'Something went wrong');
    } finally {
      setSaving(false);
    }
  }

  const inputCls = `w-full rounded-2xl px-4 py-3 text-[14px] outline-none border transition-colors ${
    isDarkMode
      ? 'bg-[#1C1C1E] border-[#333] text-white placeholder:text-[#666] focus:border-[#E31B23]'
      : 'bg-[#F4F4F5] border-transparent text-[#1a1c1c] placeholder:text-[#999] focus:border-[#E31B23]'
  }`;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[10000] bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
      />
      {/* Sheet — scrollable, sits on top of bottom nav bar */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-[10001] rounded-t-[32px] shadow-xl flex flex-col transition-colors ${
          isDarkMode ? 'bg-[#111]' : 'bg-white'
        }`}
        style={{ maxHeight: '90dvh' }}
      >
        {/* Sticky header */}
        <div className="px-6 pt-5 pb-3 shrink-0">
          <div className="w-12 h-1 rounded-full bg-[#ccc] mx-auto mb-5" />
          <h2 className={`epilogue font-black text-[20px] ${isDarkMode ? 'text-white' : 'text-[#1a1c1c]'}`}>
            Edit Profile
          </h2>
        </div>

        {/* Scrollable form body */}
        <div className="overflow-y-auto px-6 pb-2 flex flex-col gap-3 flex-1 min-h-0">
          <div>
            <label className={`text-[11px] font-bold uppercase tracking-wider mb-1 block ${isDarkMode ? 'text-[#888]' : 'text-[#999]'}`}>Name</label>
            <input className={inputCls} value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
          </div>
          <div>
            <label className={`text-[11px] font-bold uppercase tracking-wider mb-1 block ${isDarkMode ? 'text-[#888]' : 'text-[#999]'}`}>Occupation</label>
            <input className={inputCls} value={occupation} onChange={e => setOccupation(e.target.value)} placeholder="e.g. Journalist" />
          </div>
          <div>
            <label className={`text-[11px] font-bold uppercase tracking-wider mb-1 block ${isDarkMode ? 'text-[#888]' : 'text-[#999]'}`}>City</label>
            <input className={inputCls} value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Satara" />
          </div>
          <div>
            <label className={`text-[11px] font-bold uppercase tracking-wider mb-1 block ${isDarkMode ? 'text-[#888]' : 'text-[#999]'}`}>Bio</label>
            <textarea
              className={`${inputCls} resize-none`}
              rows={3}
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="A short bio…"
            />
          </div>

          {error && (
            <p className="text-[12px] text-[#E31B23] font-medium">{error}</p>
          )}
        </div>

        {/* Sticky save button — always visible and moved up */}
        <div className="px-6 pt-3 pb-8 shrink-0" style={{ paddingBottom: 'calc(24px + env(safe-area-inset-bottom))' }}>
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full h-[50px] rounded-full bg-[#E31B23] text-white font-bold text-[15px] flex items-center justify-center transition-all active:scale-[0.98] disabled:opacity-60 shadow-lg"
          >
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Location display component (resolves lat/lng async) ─────────────────────

function LocationDisplay({ raw, className }: { raw: string; className?: string }) {
  const [city, setCity] = useState<string | null>(null);

  useEffect(() => {
    if (!raw) { setCity(''); return; }
    resolveCity(raw).then(setCity);
  }, [raw]);

  if (!city && city !== '') return null; // still loading
  if (!city) return null;

  return (
    <span className={className}>
      <span className="text-[var(--red)] mr-1">📍</span>
      {city}
    </span>
  );
}

// ─── Main ProfileClient component ───────────────────────────────────────────

export function ProfileClient({ user: initialUser, articlesCount = 0 }: { user: User; articlesCount?: number }) {
  const { isDarkMode, toggleTheme } = useTheme();
  const router = useRouter();
  const logoutStore = useAuthStore((s) => s.logout);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [isAlerts, setIsAlerts] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [user, setUser] = useState<User>(initialUser);

  function handleSaved(updates: Partial<User>) {
    setUser(prev => ({ ...prev, ...updates }));
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutStore();
    } catch {
      // ignore — we navigate away regardless
    }
    router.push('/login');
    router.refresh();
  }

  const CustomToggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => {
    const trackClasses = checked
      ? 'bg-[#E31B23] border-[#E31B23]'
      : isDarkMode ? 'bg-black border-[#333]' : 'bg-[#3C3C43]/30 border-transparent';
    const thumbClasses = checked
      ? (isDarkMode ? 'bg-black' : 'bg-white')
      : (isDarkMode ? 'bg-[#1C1C1E]' : 'bg-white');
    const oRingBorder = isDarkMode ? 'border-[#555]' : 'border-[#B3B3B3]';
    const iLineBg = isDarkMode ? 'bg-black' : 'bg-white';

    return (
      <button
        onClick={onChange}
        className={`relative inline-flex h-[28px] w-[64px] items-center rounded-full transition-colors border ${trackClasses}`}
      >
        {!checked && (
          <span className="absolute left-[41px] w-[21px] flex justify-center items-center pointer-events-none">
            <span className={`w-[10px] h-[10px] rounded-full border ${oRingBorder}`} />
          </span>
        )}
        {checked && (
          <span className="absolute left-[2px] w-[21px] flex justify-center items-center pointer-events-none">
            <span className={`w-[1.5px] h-[10px] rounded-full ${iLineBg}`} />
          </span>
        )}
        <span className={`absolute left-[2px] h-[24px] w-[39px] rounded-full shadow-[0_3px_8px_rgba(0,0,0,0.15)] transition-transform duration-200 ${checked ? 'translate-x-[21px]' : 'translate-x-0'} ${thumbClasses}`} />
      </button>
    );
  };

  // Achievements — empty for now (backend doesn't have achievements yet)
  const achievements: { icon: string; label: string; subtitle: string }[] = [];

  return (
    <>
      {showEditModal && (
        <EditProfileModal
          user={user}
          isDarkMode={isDarkMode}
          onClose={() => setShowEditModal(false)}
          onSaved={handleSaved}
        />
      )}

      <div className={`block md:hidden min-h-screen ${isDarkMode ? 'bg-black text-white' : 'bg-white text-[#1a1c1c]'} pb-24 transition-colors duration-300`}>

        {/* Banner */}
        <div
          style={{ backgroundImage: `url('${user?.backgroundImage || '/profile-banner.png'}')` }}
          className="mx-4 mt-2 h-[160px] bg-cover bg-center relative overflow-hidden rounded-[24px] shadow-sm"
        >
          <button
            onClick={() => setShowEditModal(true)}
            className="absolute top-[9px] right-[9px] z-10 flex flex-row justify-center items-center px-[7px] py-[3.5px] gap-[3.5px] w-[65px] h-[23px] bg-[#E23F45]/10 rounded-[35px] backdrop-blur-sm transition-colors hover:bg-black/20 active:scale-[0.97]"
          >
            <span className="text-white text-[10px] font-normal leading-none">Edit Profile</span>
          </button>
        </div>

        {/* Avatar & Header Info */}
        <div className="px-6 relative">
          <div className="relative inline-block -mt-[42px] mb-3 z-10">
            <div className={`w-[90px] h-[90px] rounded-full overflow-hidden border-[4px] ${isDarkMode ? 'border-black bg-black' : 'border-white bg-white'} shadow-sm`}>
              <img
                src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || user?.phone || 'User'}`}
                alt={user?.name || "Profile"}
                className="w-full h-full object-cover"
              />
            </div>
            {/* Verified badge: hidden in frontend; isVerified kept in backend */}
          </div>

          <h1 className={`epilogue font-black text-[26px] leading-[31px] flex items-center mb-2 transition-colors ${isDarkMode ? 'text-white' : 'text-[#1A1C1C]'}`}>
            {user?.name || "—"}
          </h1>

          <div className="flex flex-col items-start pb-[7px] w-full max-w-[350px]">
            {user?.occupation && (
              <div className={`font-semibold text-[14.5px] mb-2 transition-colors ${isDarkMode ? 'text-[#F3F4F6]' : 'text-[#5A4A4A]'}`}>
                {user.occupation}
              </div>
            )}
            <div className={`text-[12px] leading-relaxed transition-colors ${isDarkMode ? 'text-[#F3F4F6]' : 'text-[#888888]'}`}>
              {user?.bio && <span>{user.bio}</span>}
              {user?.location && (
                <>
                  {user?.bio && <br />}
                  {/* Resolves lat/lng → city name automatically */}
                  <LocationDisplay raw={user.location} />
                </>
              )}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="flex flex-row justify-between items-center w-full max-w-[350px] mx-auto px-6 pb-[14px] mt-6 mb-6">
          <div className="flex flex-col gap-1 items-center">
            <div className="font-semibold text-[20px] text-[var(--red)] leading-none">{fmtNum(user?.followersCount)}</div>
            <div className={`text-[9px] font-bold transition-colors ${isDarkMode ? 'text-white' : 'text-[#5A4A4A]'} tracking-[0.05em] uppercase`}>Followers</div>
          </div>
          <div className="flex flex-col gap-1 items-center">
            <div className="font-semibold text-[20px] text-[var(--red)] leading-none">{fmtNum(user?.followingCount)}</div>
            <div className={`text-[9px] font-bold transition-colors ${isDarkMode ? 'text-white' : 'text-[#5A4A4A]'} tracking-[0.05em] uppercase`}>Following</div>
          </div>
          <div className="flex flex-col gap-1 items-center">
            <div className="font-semibold text-[20px] text-[var(--red)] leading-none">{fmtNum(user?.totalLikesReceived)}</div>
            <div className={`text-[9px] font-bold transition-colors ${isDarkMode ? 'text-white' : 'text-[#5A4A4A]'} tracking-[0.05em] uppercase`}>Likes</div>
          </div>
        </div>

        {/* Achievements Section */}
        <div className="mt-8 px-6">
          <div className={`text-[11px] font-black ${isDarkMode ? 'text-gray-500' : 'text-[#888888]'} tracking-[0.1em] uppercase mb-5`}>
            Achievements
          </div>

          {achievements.length === 0 ? (
            <div className={`flex flex-col items-center justify-center py-8 rounded-[24px] ${isDarkMode ? 'bg-[#1C1C1E]' : 'bg-[#F7F7F8]'}`}>
              <div className={`text-[14px] font-bold ${isDarkMode ? 'text-[#555]' : 'text-[#BBBBBB]'}`}>No Achievements Yet</div>
              <div className={`text-[11px] mt-1 ${isDarkMode ? 'text-[#444]' : 'text-[#CCCCCC]'}`}>Keep reading and engaging to earn badges!</div>
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 scroll-x">
              {achievements.map((ach, i) => (
                <div key={i} className="flex-[0_0_175px] bg-white shadow-[0_12px_32px_rgba(185,0,20,0.04)] rounded-[32px] p-[12px] flex items-center gap-[13px] h-[64px] transition-colors">
                  <div className="w-[40px] h-[40px] rounded-full bg-[#E31B23]/10 flex items-center justify-center shrink-0">
                    <span className="text-[20px]">{ach.icon}</span>
                  </div>
                  <div className="flex flex-col justify-center min-w-0">
                    <div className="font-bold text-[16px] leading-tight truncate text-[#1a1c1c]">{ach.label}</div>
                    <div className="text-[11px] font-medium uppercase tracking-widest mt-0.5 leading-none text-[#5D3F3C]/60">{ach.subtitle}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Settings & Toggles List */}
        <div className="mt-8 flex flex-col gap-[10px] px-6 pb-8">

          <Link href="/profile/interests" className="flex items-center justify-between group transition-colors w-full h-[32px]">
            <div className={`font-bold text-[15px] transition-colors ${isDarkMode ? 'text-white' : 'text-[#1a1c1c]'}`}>Manage your Interests</div>
            <Icon name="chevron-right" size={24} color="#E31B23" stroke={1.5} className="group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link href="/profile/articles" className="flex items-center justify-between group transition-colors w-full h-[32px]">
            <div className={`font-bold text-[15px] transition-colors ${isDarkMode ? 'text-white' : 'text-[#1a1c1c]'}`}>Your Articles</div>
            <Icon name="chevron-right" size={24} color="#E31B23" stroke={1.5} className="group-hover:translate-x-1 transition-transform" />
          </Link>

          <div className="flex items-center justify-between transition-colors w-full h-[41px]">
            <div className={`font-bold text-[15px] transition-colors ${isDarkMode ? 'text-white' : 'text-[#1a1c1c]'}`}>Dark Theme</div>
            <CustomToggle checked={isDarkMode} onChange={toggleTheme} />
          </div>

          <div className="flex items-center justify-between transition-colors w-full h-[41px]">
            <div className={`font-bold text-[15px] transition-colors ${isDarkMode ? 'text-white' : 'text-[#1a1c1c]'}`}>Offline Mode</div>
            <CustomToggle checked={isOfflineMode} onChange={() => setIsOfflineMode(!isOfflineMode)} />
          </div>

          <div className="flex items-center justify-between transition-colors w-full h-[41px]">
            <div className={`font-bold text-[15px] transition-colors ${isDarkMode ? 'text-white' : 'text-[#1a1c1c]'}`}>Alerts</div>
            <CustomToggle checked={isAlerts} onChange={() => setIsAlerts(!isAlerts)} />
          </div>

          <button className="flex items-center justify-between group transition-colors w-full h-[32px]">
            <div className={`font-bold text-[15px] transition-colors ${isDarkMode ? 'text-white' : 'text-[#1a1c1c]'}`}>Feedback</div>
            <Icon name="chevron-right" size={24} color="#E31B23" stroke={1.5} className="group-hover:translate-x-1 transition-transform" />
          </button>

          {/* Log Out — calls DELETE /api/auth/session then redirects */}
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center w-full max-w-[366px] h-[46px] p-[12px] gap-[12px] bg-[#FFBAB9]/30 border border-[#C41F1C] rounded-full mt-4 transition-all active:scale-[0.98] disabled:opacity-60"
          >
            <div className="flex-1 flex flex-col items-start">
              <span className="font-bold text-[15px] leading-[18px] text-[#C41F1C]">
                {loggingOut ? 'Logging out…' : 'Log Out'}
              </span>
            </div>
            <Icon name="log-out" size={20} color="#C41F1C" stroke={2} className="shrink-0" />
          </button>

        </div>

      </div>

      {/* Desktop View (>= 768px) */}
      <div className={`hidden md:block fade-in pt-4 md:pt-6 px-4 md:px-14 max-w-[760px] mx-auto pb-10 ${isDarkMode ? 'text-white' : 'text-[#1a1c1c]'}`}>
        
        {/* Banner */}
        <div 
          style={{ backgroundImage: `url('${user?.backgroundImage || '/profile-banner.png'}')` }}
          className="relative h-[160px] rounded-[24px] overflow-hidden bg-cover bg-center shadow-sm"
        >
          <button
            onClick={() => setShowEditModal(true)}
            className="absolute top-[12px] right-[12px] z-10 flex flex-row justify-center items-center px-[12px] py-[6px] gap-[4px] bg-[#E31B23]/10 border border-[#E31B23]/30 hover:bg-[#E31B23]/20 rounded-[35px] backdrop-blur-sm transition-all active:scale-[0.97]"
          >
            <span className="text-white text-[12px] font-semibold leading-none">Edit Profile</span>
          </button>
        </div>

        {/* Avatar & Header Info */}
        <div className="px-2 relative">
          <div className="relative inline-block -mt-10 mb-3 z-10">
            <div className={`w-[88px] h-[88px] rounded-full overflow-hidden border-4 ${isDarkMode ? 'border-black bg-black' : 'border-white bg-white'} shadow-sm`}>
              <img 
                src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || user?.phone || 'User'}`} 
                alt={user?.name || "Profile"} 
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <h1 className="epilogue font-bold text-[24px] leading-tight mb-1">
            {user?.name || "—"}
          </h1>
          {user?.occupation && (
            <div className={`font-semibold text-[13px] mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-[#1a1c1c]'}`}>
              {user.occupation}
            </div>
          )}
          <div className={`text-[11px] leading-relaxed max-w-[280px] ${isDarkMode ? 'text-gray-400' : 'text-[var(--muted)]'}`}>
            {user?.bio || ""}
            {user?.location && (
              <>
                <br />
                <LocationDisplay raw={user.location} className="inline-block mt-1" />
              </>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="flex flex-row justify-between items-center w-full max-w-[400px] mx-auto px-2 mt-6 mb-8">
          <div className="flex flex-col gap-0.5 items-center">
            <div className="font-semibold text-[18px] text-[var(--red)]">{fmtNum(user?.followersCount)}</div>
            <div className={`text-[9px] font-bold tracking-wider uppercase ${isDarkMode ? 'text-gray-400' : 'text-[var(--muted)]'}`}>Followers</div>
          </div>
          <div className="flex flex-col gap-0.5 items-center">
            <div className="font-semibold text-[18px] text-[var(--red)]">{fmtNum(user?.followingCount)}</div>
            <div className={`text-[9px] font-bold tracking-wider uppercase ${isDarkMode ? 'text-gray-400' : 'text-[var(--muted)]'}`}>Following</div>
          </div>
          <div className="flex flex-col gap-0.5 items-center">
            <div className="font-semibold text-[18px] text-[var(--red)]">{fmtNum(user?.totalLikesReceived)}</div>
            <div className={`text-[9px] font-bold tracking-wider uppercase ${isDarkMode ? 'text-gray-400' : 'text-[var(--muted)]'}`}>Likes</div>
          </div>
        </div>

        {/* Achievements */}
        <div className="mt-8">
          <div className={`text-[10px] font-bold tracking-wider uppercase mb-3 px-2 ${isDarkMode ? 'text-gray-500' : 'text-[var(--muted)]'}`}>
            Achievements
          </div>
          {/* No achievements empty state */}
          <div className={`flex flex-col items-center justify-center py-8 rounded-[20px] ${isDarkMode ? 'bg-[#1C1C1E]' : 'bg-[var(--bg-soft)]'}`}>
            <div className={`text-[13px] font-bold ${isDarkMode ? 'text-gray-400' : 'text-[var(--muted)]'}`}>No Achievements Yet</div>
            <div className={`text-[11px] mt-1 opacity-70 ${isDarkMode ? 'text-gray-500' : 'text-[var(--muted)]'}`}>Keep reading and engaging to earn badges!</div>
          </div>
        </div>

        {/* Menu List */}
        <div className="mt-8 flex flex-col px-2 gap-1.5">
          <Link href="/profile/interests" className={`flex items-center justify-between py-4 border-b group ${isDarkMode ? 'border-white/5' : 'border-black/5'}`}>
            <div className={`font-bold text-[14px] ${isDarkMode ? 'text-white' : 'text-[#1a1c1c]'}`}>Manage your Interests</div>
            <Icon name="chevron-right" size={16} color="var(--red)" className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link href="/profile/articles" className={`flex items-center justify-between py-4 border-b group text-left ${isDarkMode ? 'border-white/5' : 'border-black/5'}`}>
            <div className={`font-bold text-[14px] ${isDarkMode ? 'text-white' : 'text-[#1a1c1c]'}`}>Your Articles ({articlesCount})</div>
            <Icon name="chevron-right" size={16} color="var(--red)" className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <button className={`flex items-center justify-between py-4 border-b group text-left ${isDarkMode ? 'border-white/5' : 'border-black/5'}`}>
            <div className={`font-bold text-[14px] ${isDarkMode ? 'text-white' : 'text-[#1a1c1c]'}`}>Reading History</div>
            <Icon name="chevron-right" size={16} color="var(--red)" className="group-hover:translate-x-1 transition-transform" />
          </button>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className={`flex items-center justify-between py-4 border-b group text-left w-full hover:bg-red-50/30 dark:hover:bg-red-950/10 px-2 rounded-lg transition-colors ${isDarkMode ? 'border-white/5' : 'border-black/5'}`}
          >
            <div className="font-bold text-[14px] text-red-600 dark:text-red-400">
              {loggingOut ? 'Logging out…' : 'Log Out'}
            </div>
            <Icon name="log-out" size={16} color="#E31B23" className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

      </div>
    </>
  );
}
