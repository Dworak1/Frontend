import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { serverApi } from "@/lib/api/client";
import { listNotifications } from "@/lib/api/notifications";
import { formatRelative } from "@/lib/utils/format";

const TYPE_CONFIG: Record<
  string,
  { label: string; bg: string; text: string; icon: React.ReactNode }
> = {
  approval_alert: {
    label: "Article Approved",
    bg: "bg-gradient-to-tr from-emerald-500 to-teal-400 shadow-emerald-100/50",
    text: "text-emerald-700",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
      </svg>
    ),
  },
  rejection_alert: {
    label: "Article Rejected",
    bg: "bg-gradient-to-tr from-rose-500 to-pink-500 shadow-rose-100/50",
    text: "text-rose-700",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0-10.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.75c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.75h-.152c-3.196 0-6.1-1.249-8.25-3.286zm0 13.036h.008v.008H12v-.008z" />
      </svg>
    ),
  },
  follower_alert: {
    label: "New Follower",
    bg: "bg-gradient-to-tr from-indigo-500 to-violet-500 shadow-indigo-100/50",
    text: "text-indigo-700",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM3 19.235v-.111c0-1.68 1.168-3.158 2.81-3.419a19.728 19.728 0 0110.38 0c1.642.261 2.81 1.738 2.81 3.42v.11a1.986 1.986 0 01-1.985 1.985h-12.03c-1.01 0-1.85-.733-1.985-1.728z" />
      </svg>
    ),
  },
  comment_alert: {
    label: "New Comment",
    bg: "bg-gradient-to-tr from-purple-500 to-fuchsia-500 shadow-purple-100/50",
    text: "text-purple-700",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.084.29.125.597.125.912 0 3.877-3.123 7.022-6.975 7.022a7.35 7.35 0 01-1.605-.176l-4.137 2.13a.75.75 0 01-1.092-.662v-2.08a7.21 7.21 0 01-2.247-2.97A7.348 7.348 0 012.25 9.423C2.25 5.546 5.373 2.4 9.225 2.4c3.853 0 6.975 3.146 6.975 7.023 0 .075-.001.15-.003.224a4.5 4.5 0 016.053-1.136z" />
      </svg>
    ),
  },
  breaking_news_alert: {
    label: "Breaking News Alert",
    bg: "bg-gradient-to-tr from-amber-500 to-orange-400 shadow-amber-100/50",
    text: "text-amber-700",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
      </svg>
    ),
  },
  system_message: {
    label: "System Message",
    bg: "bg-gradient-to-tr from-blue-500 to-sky-400 shadow-blue-100/50",
    text: "text-blue-700",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0M3.124 7.5A8.969 8.969 0 015.292 3m13.416 0a8.969 8.969 0 012.168 4.5" />
      </svg>
    ),
  },
};

const DEFAULT_CONFIG = {
  label: "Notification",
  bg: "bg-gradient-to-tr from-slate-500 to-slate-400 shadow-slate-100/50",
  text: "text-slate-700",
  icon: (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
    </svg>
  ),
};

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let items: Awaited<ReturnType<typeof listNotifications>> = [];
  try {
    const api = await serverApi();
    items = await listNotifications(api);
  } catch {
    items = [];
  }

  return (
    <div className="container-narrow py-10 px-4 md:px-0">
      {/* Header card with gradient background */}
      <div className="relative overflow-hidden bg-gradient-to-r from-brand-900 to-brand-850 text-white rounded-3xl p-8 mb-8 shadow-xl shadow-brand-900/10">
        <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-white/5 blur-2xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 w-36 h-36 rounded-full bg-brand-500/10 blur-xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-300 bg-brand-500/20 rounded-full px-3 py-1 border border-brand-500/25">
              Personal Feed
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mt-2.5">
              Alerts &amp; Updates
            </h1>
            <p className="text-sm text-brand-200 mt-1 font-medium max-w-md">
              Stay fully informed about updates, reviews, comments, and new followers in your media network.
            </p>
          </div>
          
          {items.length > 0 && (
            <div className="flex-shrink-0 bg-white/10 backdrop-blur-md rounded-2xl px-5 py-3.5 border border-white/10 flex items-center gap-3">
              <div className="relative flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500"></span>
              </div>
              <div className="text-right">
                <p className="text-xs text-brand-200 font-bold uppercase tracking-wider">Inbox status</p>
                <p className="text-lg font-black tracking-tight leading-none mt-0.5">
                  {items.filter(i => !i.read).length} Unread
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-white/80 border border-slate-100 rounded-3xl p-12 text-center shadow-lg shadow-slate-100/50 flex flex-col items-center justify-center max-w-md mx-auto mt-6">
          <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mb-4 border border-slate-100">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-8 h-8 text-slate-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0M3.124 7.5A8.969 8.969 0 015.292 3m13.416 0a8.969 8.969 0 012.168 4.5" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-slate-800 tracking-tight">Your inbox is clear</h3>
          <p className="text-slate-400 text-xs mt-1 max-w-xs font-medium">
            When you receive updates about comments, story approvals, or new follower alerts, they will appear here.
          </p>
        </div>
      ) : (
        <ul className="space-y-3.5">
          {items.map((n) => {
            const config = TYPE_CONFIG[n.type] ?? DEFAULT_CONFIG;
            const message = (n.payload?.message as string) || config.label;
            
            return (
              <li
                key={n.id}
                className={`relative overflow-hidden group rounded-2xl border p-5 flex items-start gap-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-100/80 ${
                  n.read
                    ? "border-slate-100 bg-white"
                    : "border-brand-100 bg-gradient-to-r from-brand-50/40 to-white border-l-4 border-l-brand-500"
                }`}
              >
                {/* Dynamic Icon Badge with gradient background */}
                <div className={`flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-md ${config.bg}`}>
                  {config.icon}
                </div>

                {/* Content details */}
                <div className="flex-grow min-w-0 pr-8">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className={`text-xs font-bold ${config.text}`}>
                      {config.label}
                    </span>
                    {!n.read && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase bg-rose-50 text-rose-500 tracking-wider">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-800 leading-snug tracking-tight">
                    {message}
                  </p>
                </div>

                {/* Relative timestamp & status dot */}
                <div className="absolute right-5 top-5 flex items-center gap-3">
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider">
                    {formatRelative(n.createdAt)}
                  </span>
                  {!n.read && (
                    <div className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500 shadow-sm shadow-rose-500"></span>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

