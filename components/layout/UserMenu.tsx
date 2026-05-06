"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@/lib/types/api";
import { useAuthStore } from "@/lib/stores/authStore";
import { cn } from "@/lib/utils/cn";

export function UserMenu({ user }: { user: User }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const initials = (user.name ?? user.phone).slice(0, 2).toUpperCase();

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700"
        aria-label="Open user menu"
      >
        {initials}
      </button>
      <div
        className={cn(
          "absolute right-0 mt-2 w-48 origin-top-right rounded-lg border border-slate-200 bg-white py-1 shadow-lg transition",
          open ? "opacity-100 scale-100" : "pointer-events-none opacity-0 scale-95",
        )}
      >
        <Link
          href="/profile"
          onClick={() => setOpen(false)}
          className="block px-4 py-2 text-sm hover:bg-slate-50"
        >
          Profile
        </Link>
        <Link
          href="/bookmarks"
          onClick={() => setOpen(false)}
          className="block px-4 py-2 text-sm hover:bg-slate-50"
        >
          Bookmarks
        </Link>
        <Link
          href="/notifications"
          onClick={() => setOpen(false)}
          className="block px-4 py-2 text-sm hover:bg-slate-50"
        >
          Notifications
        </Link>
        <Link
          href="/settings"
          onClick={() => setOpen(false)}
          className="block px-4 py-2 text-sm hover:bg-slate-50"
        >
          Settings
        </Link>
        <button
          onClick={async () => {
            setOpen(false);
            await logout();
            router.replace("/");
          }}
          className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
        >
          Log out
        </button>
      </div>
    </div>
  );
}
