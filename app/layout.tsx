import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const serif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://tmnnews.com",
  ),
  title: { default: "TMN News", template: "%s — TMN News" },
  description: "English-language news, fast and trustworthy.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${serif.variable}`}>
      <body className="min-h-screen flex flex-col">
        <QueryProvider>
          <Header />
          <main className="flex-1 pb-20 md:pb-8">{children}</main>
          <Footer />
          <MobileBottomNav />
        </QueryProvider>
      </body>
    </html>
  );
}
