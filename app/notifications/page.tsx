import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { serverApi } from "@/lib/api/client";
import { listNotifications } from "@/lib/api/notifications";
import { formatRelative } from "@/lib/utils/format";

const TYPE_LABELS: Record<string, string> = {
  approval_alert: "Article approved",
  rejection_alert: "Article rejected",
  follower_alert: "New follower",
  comment_alert: "New comment",
  breaking_news_alert: "Breaking news",
  system_message: "Update",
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
    <div className="container-narrow py-6">
      <h1 className="headline mb-6 text-3xl font-bold">Notifications</h1>
      {items.length === 0 ? (
        <p className="text-slate-500">No notifications.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((n) => (
            <li
              key={n.id}
              className={`rounded-lg border p-3 ${n.read ? "border-slate-200 bg-white" : "border-brand-200 bg-brand-50"}`}
            >
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-medium text-slate-700">
                  {TYPE_LABELS[n.type] ?? n.type}
                </span>
                <span>{formatRelative(n.createdAt)}</span>
              </div>
              {typeof n.payload?.message === "string" && (
                <p className="mt-1 text-sm text-slate-800">
                  {n.payload.message as string}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
