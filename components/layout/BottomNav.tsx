'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";

export function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { key: '/', label: 'Home', icon: 'home' },
    { key: '/search', label: 'Search', icon: 'search-nav' },
    { key: '/bookmarks', label: 'Saved', icon: 'bookmark' },
    { key: '/profile', label: 'You', icon: 'user' },
  ];

  return (
    <nav className="md:hidden fixed inset-x-0 bottom-0 bg-white/95 dark:bg-black backdrop-blur-md border-t border-[#EAEAEA] dark:border-[#333333] px-8 py-3 z-[9999] flex justify-between items-center pb-[calc(12px+env(safe-area-inset-bottom))] transition-colors duration-300">
      {navItems.map((item) => {
        const active = pathname === item.key;
        return (
          <Link 
            key={item.key} 
            href={item.key} 
            className="flex flex-col items-center gap-1 group transition-colors"
          >
            <Icon 
              name={
                item.key === '/' ? (active ? 'home-fill' : 'home') : 
                item.key === '/bookmarks' ? (active ? 'bookmark-fill' : 'bookmark') :
                item.key === '/search' ? (active ? 'search-nav-fill' : 'search-nav') : 
                item.icon
              } 
              size={24} 
              color={active ? 'var(--red)' : 'currentColor'} 
              stroke={active ? (item.key === '/bookmarks' ? 0 : 2.5) : 1.5}
              className={`group-hover:scale-110 transition-transform ${active ? '' : 'text-[#1a1c1c] dark:text-white'}`}
            />
            <span className={`text-[10px] font-medium transition-colors ${active ? 'text-[#1a1c1c] dark:text-white' : 'text-[#1a1c1c] dark:text-[#a0a0a0]'}`}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
