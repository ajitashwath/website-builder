"use client";

import { getThemeName } from "@/lib/themes";

export function ThemeThumb({ theme, selected }: { theme: "calm" | "editorial" | "bold"; selected: boolean }) {
  const ring = selected ? "ring-2 ring-clay" : "ring-1 ring-line";
  const base = `relative aspect-[4/3] w-full overflow-hidden rounded-[14px] bg-paper ${ring}`;

  if (theme === "calm") {
    return (
      <div className={base}>
        <div className="absolute inset-3 rounded-[10px] bg-cream" />
        <div className="absolute left-5 top-5 h-2 w-16 rounded-full bg-clay/80" />
        <div className="absolute left-5 top-9 h-2 w-24 rounded-full bg-ink/70" />
        <div className="absolute left-5 top-13 h-1.5 w-20 rounded-full bg-fog/60" />
        <div className="absolute bottom-4 left-5 right-5 grid grid-cols-2 gap-1.5">
          <div className="h-6 rounded-[8px] bg-paper shadow-sm" />
          <div className="h-6 rounded-[8px] bg-paper shadow-sm" />
        </div>
        <p className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[9px] font-bold text-ink">
          {getThemeName(theme)}
        </p>
      </div>
    );
  }

  if (theme === "editorial") {
    return (
      <div className={base}>
        <div className="absolute inset-x-3 top-3 bottom-3 border-t border-ink/30" />
        <div className="absolute left-4 top-4 h-1.5 w-14 rounded-full bg-clay" />
        <div className="absolute left-4 top-8 h-2 w-28 font-serif text-ink" />
        <div className="absolute left-4 top-8 h-2 w-24 rounded-full bg-ink/80" />
        <div className="absolute left-4 top-12 h-1 w-20 rounded-full bg-fog/60" />
        <div className="absolute bottom-4 left-4 right-4 h-px bg-ink/20" />
        <div className="absolute bottom-2 left-4 right-4 h-px bg-ink/20" />
        <p className="absolute bottom-0 left-1/2 -translate-x-1/2 text-[9px] font-bold text-ink">
          {getThemeName(theme)}
        </p>
      </div>
    );
  }

  return (
    <div className={`${base} bg-ink`}>
      <div className="absolute inset-3 rounded-[10px] bg-ink" />
      <div className="absolute left-4 top-4 inline-flex rounded-full bg-clay px-2 py-0.5 text-[7px] font-bold uppercase text-white">
        New
      </div>
      <div className="absolute left-4 top-9 h-3 w-24 rounded-sm bg-paper" />
      <div className="absolute left-4 top-14 h-1.5 w-20 rounded-sm bg-paper/60" />
      <div className="absolute bottom-4 left-4 right-4 grid grid-cols-2 gap-1.5">
        <div className="h-5 rounded-[8px] bg-clay" />
        <div className="h-5 rounded-[8px] bg-paper/20" />
      </div>
      <p className="absolute bottom-0 left-1/2 -translate-x-1/2 text-[9px] font-bold text-paper">
        {getThemeName(theme)}
      </p>
    </div>
  );
}