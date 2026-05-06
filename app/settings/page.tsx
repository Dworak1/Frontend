import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="container-narrow space-y-6 py-6">
      <h1 className="headline text-3xl font-bold">Settings</h1>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="mb-2 text-sm font-semibold text-slate-700">Account</h2>
        <p className="text-sm text-slate-600">{user.phone}</p>
        {user.email && <p className="text-sm text-slate-600">{user.email}</p>}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="mb-2 text-sm font-semibold text-slate-700">Notifications</h2>
        <p className="text-sm text-slate-600">
          Web push notifications are available — enable them from your browser when prompted.
        </p>
      </section>
    </div>
  );
}
