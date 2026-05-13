import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { serverApi } from "@/lib/api/client";
import { getMyArticles } from "@/lib/api/articles";
import type { Article } from "@/lib/types/api";
import { ArticleCard } from "@/components/article/ArticleCard";
import { Icon } from "@/components/ui/Icon";
import { ProfileClient } from "./ProfileClient";

export default async function ProfilePage() {
  let user = await getCurrentUser();
  
  // Mock user for development purposes if not logged in
  if (!user) {
    user = {
      id: "mock-id",
      name: "Alex Rivero",
      avatar: "/avatar.png",
      followersCount: 12400,
      followingCount: 892,
    } as any;
  }

  let articles: Article[] = [];
  try {
    const api = await serverApi();
    articles = await getMyArticles(api);
  } catch {
    articles = [];
  }

  const grouped = {
    pending: articles.filter((a) => a.status === "pending"),
    approved: articles.filter((a) => a.status === "approved"),
    rejected: articles.filter((a) => a.status === "rejected"),
  };

  return (
    <>
      <ProfileClient user={user} />
      
      <div className="hidden md:block fade-in pt-4 md:pt-6 px-4 md:px-14 max-w-[760px] mx-auto pb-10">
        
        {/* Banner */}
        <div className="relative h-[160px] rounded-[24px] overflow-hidden bg-[url('/profile-banner.png')] bg-cover bg-center shadow-sm">
          <button className="absolute top-[9px] right-[9px] z-10 flex flex-row justify-center items-center px-[7px] py-[3.5px] gap-[3.5px] w-[65px] h-[23px] bg-[#E23F45]/10 rounded-[35px] backdrop-blur-sm transition-colors hover:bg-black/20">
            <span className="text-white text-[10px] font-normal leading-none">Edit Profile</span>
          </button>
        </div>

        {/* Avatar & Header Info */}
        <div className="px-2 relative">
          <div className="relative inline-block -mt-10 mb-3 z-10">
            <div className="w-[88px] h-[88px] rounded-full overflow-hidden border-4 border-white shadow-sm bg-white">
              <img 
                src={user?.avatar || "/avatar.png"} 
                alt={user?.name || "Alex Rivero"} 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute bottom-1 right-1 w-5 h-5 bg-[var(--red)] rounded-full border-2 border-white flex items-center justify-center shadow-sm">
              <Icon name="check" size={10} color="#fff" stroke={3} />
            </div>
          </div>

          <h1 className="epilogue font-bold text-[24px] text-[#1a1c1c] leading-tight mb-1">
            {user?.name || "Alex Rivero"}
          </h1>
          <div className="font-semibold text-[13px] text-[#1a1c1c] mb-1.5">
            Digital Anthropologist & News Curator
          </div>
          <div className="text-[11px] text-[var(--muted)] leading-relaxed max-w-[280px]">
            Documenting the kinetic shift of global narratives.
            <br />
            <span className="text-[var(--red)] mr-1">📍</span> London / NYC
          </div>
        </div>

        {/* Stats */}
        <div className="flex flex-row justify-between items-center w-full max-w-[400px] mx-auto px-2 mt-6 mb-8">
          <div className="flex flex-col gap-0.5 items-center">
            <div className="font-semibold text-[18px] text-[var(--red)]">{(user?.followersCount || 0) >= 1000 ? ((user?.followersCount || 0) / 1000).toFixed(1) + 'k' : user?.followersCount || '12.4k'}</div>
            <div className="text-[9px] font-bold text-[var(--muted)] tracking-wider uppercase">Followers</div>
          </div>
          <div className="flex flex-col gap-0.5 items-center">
            <div className="font-semibold text-[18px] text-[var(--red)]">{user?.followingCount || '892'}</div>
            <div className="text-[9px] font-bold text-[var(--muted)] tracking-wider uppercase">Following</div>
          </div>
          <div className="flex flex-col gap-0.5 items-center">
            <div className="font-semibold text-[18px] text-[var(--red)]">45k</div>
            <div className="text-[9px] font-bold text-[var(--muted)] tracking-wider uppercase">Likes</div>
          </div>
        </div>

        {/* Achievements */}
        <div className="mt-8">
          <div className="text-[10px] font-bold text-[var(--muted)] tracking-wider uppercase mb-3 px-2">
            Achievements
          </div>
          <div className="scroll-x flex gap-3 pb-2 px-2 -mx-2 pl-4">
            
            <div className="flex-[0_0_160px] bg-[var(--bg-soft)] rounded-[16px] p-3 flex items-center gap-3 shadow-sm border border-black/5">
              <div className="w-9 h-9 rounded-full bg-[#FFE5E5] flex items-center justify-center shrink-0">
                <Icon name="medal" size={16} color="var(--red)" />
              </div>
              <div className="flex flex-col min-w-0">
                <div className="font-bold text-[12px] text-[#1a1c1c] truncate">News Hound</div>
                <div className="text-[9.5px] font-semibold text-[var(--muted)] uppercase tracking-wide">Level 12</div>
              </div>
            </div>

            <div className="flex-[0_0_160px] bg-[var(--bg-soft)] rounded-[16px] p-3 flex items-center gap-3 shadow-sm border border-black/5">
              <div className="w-9 h-9 rounded-full bg-[#E5F0FF] flex items-center justify-center shrink-0">
                <Icon name="message-square" size={16} color="#0066FF" />
              </div>
              <div className="flex flex-col min-w-0">
                <div className="font-bold text-[12px] text-[#1a1c1c] truncate">Comment Guru</div>
                <div className="text-[9.5px] font-semibold text-[var(--muted)] uppercase tracking-wide">Top 1%</div>
              </div>
            </div>

          </div>
        </div>

        {/* Menu List */}
        <div className="mt-8 flex flex-col px-2">
          <button className="flex items-center justify-between py-4 border-b border-black/5 group">
            <div className="font-bold text-[14px] text-[#1a1c1c]">Manage your Interests</div>
            <Icon name="chevron-right" size={16} color="var(--red)" className="group-hover:translate-x-1 transition-transform" />
          </button>
          <button className="flex items-center justify-between py-4 border-b border-black/5 group">
            <div className="font-bold text-[14px] text-[#1a1c1c]">Your Articles ({articles.length})</div>
            <Icon name="chevron-right" size={16} color="var(--red)" className="group-hover:translate-x-1 transition-transform" />
          </button>
          <button className="flex items-center justify-between py-4 border-b border-black/5 group">
            <div className="font-bold text-[14px] text-[#1a1c1c]">Reading History</div>
            <Icon name="chevron-right" size={16} color="var(--red)" className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

      </div>
    </>
  );
}

function Section({
  title,
  articles,
  showReason,
}: {
  title: string;
  articles: Article[];
  showReason?: boolean;
}) {
  if (articles.length === 0) return null;
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-semibold">
        {title} <span className="text-sm text-slate-400">({articles.length})</span>
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((a) => (
          <div key={a.id} className="space-y-2">
            <ArticleCard article={a} />
            {showReason && a.rejectionReason && (
              <p className="rounded-lg bg-red-50 p-2 text-xs text-red-700">
                {a.rejectionReason}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
