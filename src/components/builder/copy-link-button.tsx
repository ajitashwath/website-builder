"use client";

import { useState } from "react";
import { CheckIcon } from "@/components/icons";

async function writeClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall through to the legacy copy path.
    }
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(textarea);
  if (!ok) throw new Error("Copy failed");
}

export function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function copy() {
    try {
      await writeClipboard(url);
      setCopied(true);
      setError(null);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Copy failed. Select the link and copy it.");
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => void copy()}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-hairline bg-pure-white px-5 text-[14px] font-medium text-editorial-ink transition-colors hover:bg-linen focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-violet"
      >
        {copied ? <CheckIcon className="h-4 w-4 text-iron" /> : null}
        <span>{copied ? "Copied" : "Copy link"}</span>
      </button>
      {error ? (
        <p role="alert" className="mt-2 text-[13px] font-medium text-iron">
          {error}
        </p>
      ) : null}
    </div>
  );
}
