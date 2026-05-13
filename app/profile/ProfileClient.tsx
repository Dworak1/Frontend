'use client';
import React, { useState } from 'react';
import { Icon } from "@/components/ui/Icon";
import { useTheme } from "@/components/providers/ThemeProvider";

export function ProfileClient({ user }: { user: any }) {
  const { isDarkMode, toggleTheme } = useTheme();
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [isAlerts, setIsAlerts] = useState(false);

  const CustomToggle = ({ checked, onChange }: { checked: boolean, onChange: () => void }) => {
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

  return (
    <div className={`block md:hidden min-h-screen ${isDarkMode ? 'bg-black text-white' : 'bg-white text-[#1a1c1c]'} pb-24 transition-colors duration-300`}>
      
      {/* Banner */}
      <div className="mx-4 mt-2 h-[160px] bg-[url('/profile-banner.png')] bg-cover bg-center relative overflow-hidden rounded-[24px] shadow-sm">
        <button className="absolute top-[9px] right-[9px] z-10 flex flex-row justify-center items-center px-[7px] py-[3.5px] gap-[3.5px] w-[65px] h-[23px] bg-[#E23F45]/10 rounded-[35px] backdrop-blur-sm transition-colors">
          <span className="text-white text-[10px] font-normal leading-none">Edit Profile</span>
        </button>
      </div>

      {/* Avatar & Header Info */}
      <div className="px-6 relative">
        <div className="relative inline-block -mt-[42px] mb-3 z-10">
          <div className={`w-[90px] h-[90px] rounded-full overflow-hidden border-[4px] ${isDarkMode ? 'border-black bg-black' : 'border-white bg-white'} shadow-sm`}>
            <img 
              src={user?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex"} 
              alt={user?.name || "Alex Rivero"} 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute bottom-1 right-0 drop-shadow-sm">
            <Icon name="verified" size={22} />
          </div>
        </div>

        <h1 className={`epilogue font-black text-[26px] leading-[31px] flex items-center mb-2 transition-colors ${isDarkMode ? 'text-white' : 'text-[#1A1C1C]'}`}>
          {user?.name || "Alex Rivero"}
        </h1>
        <div className="flex flex-col items-start pb-[7px] w-full max-w-[350px]">
          <div className={`font-semibold text-[14.5px] mb-2 transition-colors ${isDarkMode ? 'text-[#F3F4F6]' : 'text-[#5A4A4A]'}`}>
            Digital Anthropologist & News Curator
          </div>
          <div className={`text-[12px] leading-relaxed transition-colors ${isDarkMode ? 'text-[#F3F4F6]' : 'text-[#888888]'}`}>
            Documenting the kinetic shift of global narratives. <span className="text-[var(--red)] ml-1">📍</span> London / NYC
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="flex flex-row justify-between items-center w-full max-w-[350px] mx-auto px-6 pb-[14px] mt-6 mb-6">
        <div className="flex flex-col gap-1 items-center">
          <div className="font-semibold text-[20px] text-[var(--red)] leading-none">12.4k</div>
          <div className={`text-[9px] font-bold transition-colors ${isDarkMode ? 'text-white' : 'text-[#5A4A4A]'} tracking-[0.05em] uppercase`}>Followers</div>
        </div>
        <div className="flex flex-col gap-1 items-center">
          <div className="font-semibold text-[20px] text-[var(--red)] leading-none">892</div>
          <div className={`text-[9px] font-bold transition-colors ${isDarkMode ? 'text-white' : 'text-[#5A4A4A]'} tracking-[0.05em] uppercase`}>Following</div>
        </div>
        <div className="flex flex-col gap-1 items-center">
          <div className="font-semibold text-[20px] text-[var(--red)] leading-none">45k</div>
          <div className={`text-[9px] font-bold transition-colors ${isDarkMode ? 'text-white' : 'text-[#5A4A4A]'} tracking-[0.05em] uppercase`}>Likes</div>
        </div>
      </div>

      {/* Achievements Section */}
      <div className="mt-8 px-6">
        <div className={`flex flex-col items-start px-[8px] h-[16px] text-[11px] font-black ${isDarkMode ? 'text-gray-500' : 'text-[#888888]'} tracking-[0.1em] uppercase mb-5`}>
          Achievements
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 scroll-x">
          
          <div className="flex-[0_0_175px] bg-white shadow-[0_12px_32px_rgba(185,0,20,0.04)] rounded-[32px] p-[12px] flex items-center gap-[13px] h-[64px] transition-colors">
            <div className="w-[40px] h-[40px] rounded-full bg-[#E31B23]/10 flex items-center justify-center shrink-0">
              <Icon name="news-hound-book" size={20} color="#B90014" />
            </div>
            <div className="flex flex-col justify-center min-w-0">
              <div className="font-bold text-[16px] leading-tight truncate text-[#1a1c1c]">News Hound</div>
              <div className="text-[11px] font-medium uppercase tracking-widest mt-0.5 leading-none text-[#5D3F3C]/60">LEVEL 12</div>
            </div>
          </div>

          <div className="flex-[0_0_191px] bg-white shadow-[0_12px_32px_rgba(185,0,20,0.04)] rounded-[32px] p-[12px] flex items-center gap-[13px] h-[64px] transition-colors">
            <div className="w-[40px] h-[40px] rounded-full bg-[#0079B9]/10 flex items-center justify-center shrink-0">
              <Icon name="comment-guru-chat" size={20} color="#005F93" />
            </div>
            <div className="flex flex-col justify-center min-w-0">
              <div className="font-bold text-[16px] leading-tight truncate text-[#1a1c1c]">Comment Guru</div>
              <div className="text-[11px] font-medium uppercase tracking-widest mt-0.5 leading-none text-[#5D3F3C]/60">TOP 1%</div>
            </div>
          </div>

          <div className="flex-[0_0_191px] bg-white shadow-[0_12px_32px_rgba(185,0,20,0.04)] rounded-[32px] p-[12px] flex items-center gap-[13px] h-[64px] transition-colors">
            <div className="w-[40px] h-[40px] rounded-full bg-[#E31B23]/10 flex items-center justify-center shrink-0">
              <Icon name="zap" size={20} color="#B90014" stroke={0} />
            </div>
            <div className="flex flex-col justify-center min-w-0">
              <div className="font-bold text-[16px] leading-tight truncate text-[#1a1c1c]">Trend Spotter</div>
              <div className="text-[11px] font-medium uppercase tracking-widest mt-0.5 leading-none text-[#5D3F3C]/60">30 DAY STREAK</div>
            </div>
          </div>

        </div>
      </div>

      {/* Settings & Toggles List */}
      <div className="mt-8 flex flex-col gap-[10px] px-6 pb-8">
        
        <button className="flex items-center justify-between group transition-colors w-full h-[32px]">
          <div className={`font-bold text-[15px] transition-colors ${isDarkMode ? 'text-white' : 'text-[#1a1c1c]'}`}>Manage your Interests</div>
          <Icon name="chevron-right" size={24} color="#E31B23" stroke={1.5} className="group-hover:translate-x-1 transition-transform" />
        </button>
        <button className="flex items-center justify-between group transition-colors w-full h-[32px]">
          <div className={`font-bold text-[15px] transition-colors ${isDarkMode ? 'text-white' : 'text-[#1a1c1c]'}`}>Your Articles</div>
          <Icon name="chevron-right" size={24} color="#E31B23" stroke={1.5} className="group-hover:translate-x-1 transition-transform" />
        </button>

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

        <button className="flex items-center w-full max-w-[366px] h-[46px] p-[12px] gap-[12px] bg-[#FFBAB9]/30 border border-[#C41F1C] rounded-full mt-4 transition-all active:scale-[0.98]">
          <div className="flex-1 flex flex-col items-start">
            <span className="font-bold text-[15px] leading-[18px] text-[#C41F1C]">Log Out</span>
          </div>
          <Icon name="log-out" size={20} color="#C41F1C" stroke={2} className="shrink-0" />
        </button>

      </div>

    </div>
  );
}
