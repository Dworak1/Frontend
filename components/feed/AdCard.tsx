import Image from "next/image";
import type { AdCard as AdCardType } from "@/lib/types/api";

export function AdCard({ ad }: { ad: AdCardType }) {
  return (
    <a
      href={ad.targetUrl}
      target="_blank"
      rel="noopener noreferrer sponsored"
      className="block overflow-hidden rounded-xl border border-amber-200 bg-amber-50"
    >
      <div className="relative aspect-[16/9] w-full bg-amber-100">
        {ad.mediaUrl && (
          <Image src={ad.mediaUrl} alt={ad.title} fill className="object-cover" />
        )}
      </div>
      <div className="space-y-1 p-4">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
          Sponsored
        </span>
        <h3 className="text-sm font-medium text-slate-900">{ad.title}</h3>
      </div>
    </a>
  );
}
