"use client";

import { useEffect, useRef } from "react";

export default function AdBanner({ slot, format = "auto", className = "" }) {
  const pushedRef = useRef(false);
  const resolvedSlot = slot || process.env.NEXT_PUBLIC_ADSENSE_SLOT;

  useEffect(() => {
    if (!resolvedSlot || pushedRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // Ignore AdSense load errors in dev or blocked browsers
    }
  }, [resolvedSlot]);

  if (!resolvedSlot) return null;

  return (
    <aside
      aria-label="Publicité"
      className={`my-10 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-center dark:border-slate-800 dark:bg-slate-900/50 ${className}`}
    >
      <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        Publicité
      </p>
      <div className="flex min-h-[90px] items-center justify-center">
        <ins
          className="adsbygoogle block w-full"
          style={{ display: "block" }}
          data-ad-client="ca-pub-5580556994955780"
          data-ad-slot={resolvedSlot}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
