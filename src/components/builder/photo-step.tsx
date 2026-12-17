"use client";

import { useState } from "react";
import { CloseIcon, ImageIcon } from "@/components/icons";
import { shrinkPhoto } from "@/lib/image-client";
import { MAX_PHOTOS } from "@/lib/questions";
import type { Photo } from "@/lib/schemas";

type PhotoStepProps = {
  token: string;
  photos: Photo[];
  onChange: (photos: Photo[]) => Promise<void>;
  onUploadingChange: (uploading: boolean) => void;
};

export function PhotoStep({ token, photos, onChange, onUploadingChange }: PhotoStepProps) {
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const busy = uploading > 0;

  async function handleFiles(files: File[]) {
    if (files.length === 0 || busy) return;
    setError(null);
    const room = MAX_PHOTOS - photos.length;
    if (room <= 0) {
      setError(`You can add up to ${MAX_PHOTOS} photos.`);
      return;
    }
    const chosen = files.slice(0, room);
    if (chosen.length < files.length) {
      setError(`You can add up to ${MAX_PHOTOS} photos. Extra photos were not added.`);
    }

    let nextPhotos = [...photos];
    let failed = 0;
    setUploading(chosen.length);
    onUploadingChange(true);
    for (const file of chosen) {
      try {
        const blob = await shrinkPhoto(file);
        const form = new FormData();
        form.append("token", token);
        form.append("file", blob, "photo.jpg");
        const response = await fetch("/api/uploads", { method: "POST", body: form });
        const data = (await response.json().catch(() => ({}))) as { url?: string };
        if (!response.ok || !data.url) throw new Error("Upload failed");
        nextPhotos = [...nextPhotos, { url: data.url, alt: "" }];
        await onChange(nextPhotos);
      } catch {
        failed += 1;
      } finally {
        setUploading((count) => Math.max(0, count - 1));
      }
    }
    setUploading(0);
    onUploadingChange(false);
    if (failed > 0) setError("One photo could not be added. Try another photo.");
  }

  async function removePhoto(index: number) {
    if (busy) return;
    setError(null);
    setUploading(1);
    onUploadingChange(true);
    try {
      await onChange(photos.filter((_, itemIndex) => itemIndex !== index));
    } catch {
      setError("That photo could not be removed. Please try again.");
    } finally {
      setUploading(0);
      onUploadingChange(false);
    }
  }

  return (
    <div>
      {photos.length > 0 ? (
        <>
          <p className="mt-6 text-[13px] font-medium text-graphite">
            {photos.length} of {MAX_PHOTOS} photos added
          </p>
          <ul className="mt-3 grid grid-cols-3 gap-2.5">
            {photos.map((photo, index) => (
              <li
                key={`${photo.url}-${index}`}
                className="relative aspect-square overflow-hidden rounded-md border border-hairline bg-linen"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => void removePhoto(index)}
                  disabled={busy}
                  aria-label={`Remove photo ${index + 1}`}
                  className="absolute right-1.5 top-1.5 flex h-9 w-9 items-center justify-center rounded-md bg-editorial-ink/80 text-white backdrop-blur transition-colors hover:bg-editorial-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pure-white disabled:opacity-50"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <input
        id="photo-input"
        type="file"
        accept="image/*"
        multiple
        disabled={busy}
        className="sr-only"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          void handleFiles(files);
        }}
      />
      <label
        htmlFor="photo-input"
        className={`mt-6 flex min-h-[148px] w-full cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-hairline bg-pure-white px-5 py-6 text-center transition-colors hover:border-electric-violet ${
          busy ? "pointer-events-none opacity-60" : ""
        }`}
      >
        {busy ? (
          <span
            className="h-6 w-6 animate-spin rounded-full border-2 border-electric-violet/25 border-t-electric-violet"
            aria-hidden="true"
          />
        ) : (
          <span className="flex h-11 w-11 items-center justify-center rounded-md bg-linen text-electric-violet">
            <ImageIcon className="h-5 w-5" />
          </span>
        )}
        <span className="mt-3 text-[15px] font-medium text-editorial-ink">
          {busy ? "Adding photos..." : photos.length > 0 ? "Add more photos" : "Add photos"}
        </span>
        <span className="mt-1 text-[13px] leading-5 text-graphite">
          Take a photo or choose from your phone. Up to {MAX_PHOTOS}.
        </span>
      </label>

      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-md bg-linen px-4 py-3 text-[13px] font-medium leading-5 text-iron"
        >
          {error}
        </p>
      ) : null}
      <p className="mt-3 text-[13px] leading-5 text-graphite">
        You can skip this now and add photos later.
      </p>
    </div>
  );
}
