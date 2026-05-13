import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Inter, Epilogue } from "next/font/google";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BottomNav } from "@/components/layout/BottomNav";
import "./globals.css";

import { ThemeProvider } from "@/components/providers/ThemeProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const epilogue = Epilogue({
  subsets: ["latin"],
  variable: "--font-epilogue",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://tmnnews.com",
  ),
  title: { default: "TMN News", template: "%s — TMN News" },
  description: "Today Media Network — English-language news, fast and trustworthy.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${epilogue.variable}`} suppressHydrationWarning>
      <body className="min-h-screen flex flex-col font-sans overflow-x-hidden bg-white dark:bg-black text-[#1a1c1c] dark:text-white transition-colors duration-300">
        <ThemeProvider>
          <QueryProvider>
            <Header />
            <main className="flex-1 pb-16 md:pb-0">{children}</main>
            <Footer />
            <BottomNav />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

