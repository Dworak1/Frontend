"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";

export function SearchInput({ initialValue }: { initialValue: string }) {
  const [value, setValue] = useState(initialValue);
  const router = useRouter();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) {
          router.push(`/search?q=${encodeURIComponent(value)}`);
        }
      }}
      className="flex items-center w-full max-w-[600px] rounded-full bg-gray-100 dark:bg-white/10 px-4 py-3 gap-3 transition-colors"
    >
      <Icon name="search" size={18} color="var(--red)" className="shrink-0" />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search news..."
        className="flex-1 bg-transparent border-none outline-none text-[15px] text-[#1a1c1c] dark:text-white placeholder:text-gray-500 focus:outline-none focus:ring-0"
      />
      <button type="submit" className="shrink-0">
        <Icon name="mic" size={18} color="var(--red)" />
      </button>
    </form>
  );
}
