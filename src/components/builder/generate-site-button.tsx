"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowIcon } from "@/components/icons";

export function GenerateSiteButton({ token }: { token: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/sites/${token}/generate`, { method: "POST" });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error || "We could not build your site. Please try again.");
      }
      router.refresh();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "We could not build your site. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => void generate()}
        disabled={busy}
        className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-clay px-6 text-[15px] font-bold text-white shadow-[0_16px_30px_-16px_rgba(168,67,42,0.8)] transition-colors hover:bg-clay-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay disabled:cursor-wait disabled:opacity-60 sm:w-auto"
      >
        <span>{busy ? "Building your site..." : "Build my site"}</span>
        {!busy ? <ArrowIcon className="h-4 w-4" /> : null}
      </button>
      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-[18px] bg-[#f7dfd8] px-4 py-3 text-[13px] font-medium leading-5 text-[#7a2c19]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
