"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowIcon } from "@/components/icons";

export function PublishButton({ token }: { token: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function publish() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/sites/${token}/publish`, { method: "POST" });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error || "We could not publish your site. Please try again.");
      }
      router.push(`/build/${token}/published`);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "We could not publish your site. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void publish()}
        disabled={busy}
        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-carbon px-4 text-[12px] font-medium text-white transition-colors hover:bg-iron focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pure-white disabled:cursor-wait disabled:opacity-60"
      >
        <span>{busy ? "Publishing..." : "Publish"}</span>
        {!busy ? <ArrowIcon className="h-3.5 w-3.5" /> : null}
      </button>
      {error ? (
        <div
          role="alert"
          className="fixed left-1/2 top-28 z-[70] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-md bg-linen px-4 py-3 text-center text-[13px] font-medium leading-5 text-iron"
        >
          {error}
        </div>
      ) : null}
    </>
  );
}
