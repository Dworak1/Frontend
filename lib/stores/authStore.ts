"use client";

import { create } from "zustand";
import type { User } from "@/lib/types/api";

type AuthState = {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  logout: async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    set({ user: null });
  },
}));
