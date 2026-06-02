"use client";

import { useState, useEffect, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/stores/authStore";

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  const setUser = useAuthStore((s) => s.setUser);

  useEffect(() => {
    async function restoreSession() {
      try {
        const res = await fetch("/api/auth/session");
        if (res.ok) {
          const body = await res.json();
          if (body.success && body.data?.user) {
            setUser(body.data.user);
          }
        }
      } catch (err) {
        console.error("Failed to restore auth session on mount:", err);
      }
    }
    restoreSession();
  }, [setUser]);

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
