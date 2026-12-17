"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowIcon, TypeIcon } from "@/components/icons";
import { TYPE_CONFIGS } from "@/lib/questions";
import type { BusinessType } from "@/lib/schemas";

const TYPES: BusinessType[] = ["salon", "clinic", "tutor", "repair"];

export function TypePicker() {
  const router = useRouter();
  const [pending, setPending] = useState<BusinessType | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function start(type: BusinessType) {
    if (pending) return;
    setPending(type);
    setError(null);
    try {
      const response = await fetch("/api/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      const data = (await response.json().catch(() => ({}))) as { token?: string };
      if (!response.ok || !data.token) throw new Error("Could not start site");
      router.push(`/build/${data.token}`);
    } catch {
      setError("We could not start your site. Check your connection and try again.");
      setPending(null);
    }
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {TYPES.map((type) => {
          const config = TYPE_CONFIGS[type];
          const busy = pending === type;
          return (
            <button
              key={type}
              type="button"
              onClick={() => void start(type)}
              disabled={pending !== null}
              className="group relative flex min-h-[152px] flex-col items-start justify-between rounded-md border border-hairline bg-pure-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-editorial-ink/25 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-violet disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0 md:min-h-[168px] md:p-5"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-md bg-linen text-electric-violet">
                <TypeIcon type={type} className="h-5 w-5" />
              </span>
              {busy ? (
                <span
                  className="absolute right-4 top-4 h-5 w-5 animate-spin rounded-full border-2 border-electric-violet/25 border-t-electric-violet"
                  aria-hidden="true"
                />
              ) : (
                <span className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-md border border-hairline text-graphite transition-colors group-hover:border-electric-violet group-hover:bg-carbon group-hover:text-white">
                  <ArrowIcon className="h-3.5 w-3.5" />
                </span>
              )}
              <span className="mt-5 block">
                <span className="block text-[17px] font-light tracking-[-0.03em] text-editorial-ink">
                  {config.label}
                </span>
                <span className="mt-1 block text-[12px] leading-4 text-graphite">{config.blurb}</span>
              </span>
            </button>
          );
        })}
      </div>

      {pending ? (
        <p role="status" className="mt-4 text-center text-sm font-medium text-graphite">
          Setting up your site...
        </p>
      ) : null}
      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-md bg-linen px-4 py-3 text-center text-sm font-medium text-iron"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
