"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { LayoutIcon, PencilIcon, UndoIcon } from "@/components/icons";
import { EditContext } from "@/components/themes/edit-context";
import type { CopyTarget } from "@/lib/copy";
import { copyFieldMeta, setCopyValue } from "@/lib/copy";
import { THEME_OPTIONS, type ThemeOption } from "@/lib/themes";
import type { Site, SiteSpec, ThemeId } from "@/lib/schemas";
import { PublishButton } from "./publish-button";
import { ThemeThumb } from "./theme-thumb";

type Props = {
  token: string;
  site: Site;
  isLive: boolean;
  hasSite: boolean;
  children: React.ReactNode;
};

export function PreviewShell({ token, site, isLive, hasSite, children }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [looksOpen, setLooksOpen] = useState(false);
  const [editor, setEditor] = useState<{ target: CopyTarget; value: string } | null>(null);
  const [editorValue, setEditorValue] = useState("");
  const [undoStack, setUndoStack] = useState<SiteSpec[]>([]);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const patchSpec = useCallback(
    async (nextSpec: SiteSpec, message?: string) => {
      setBusy(true);
      try {
        const response = await fetch(`/api/sites/${token}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ spec: nextSpec }),
        });
        if (!response.ok) throw new Error("save");
        if (message) setToast(message);
        router.refresh();
        return true;
      } catch {
        setToast("We could not save that. Please try again.");
        return false;
      } finally {
        setBusy(false);
      }
    },
    [token, router],
  );

  const openEditor = useCallback((target: CopyTarget, value: string) => {
    setEditor({ target, value });
    setEditorValue(value);
  }, []);

  const editContextValue = useMemo(
    () => ({ editing, openEditor }),
    [editing, openEditor],
  );

  async function changeTheme(next: ThemeId) {
    if (busy || next === site.spec.theme) {
      setLooksOpen(false);
      return;
    }
    const saved = await patchSpec({ ...site.spec, theme: next }, `Switched to ${THEME_OPTIONS.find((t) => t.id === next)?.name ?? next}.`);
    if (!saved) return;
    setUndoStack((prev) => [...prev, site.spec]);
    setLooksOpen(false);
  }

  async function saveEdit() {
    if (!editor) return;
    const meta = copyFieldMeta(editor.target);
    if (!meta.allowEmpty && !editorValue.trim()) {
      setToast("This field cannot be empty.");
      return;
    }
    if (editorValue.trim().length > meta.maxLength) {
      setToast("That text is too long.");
      return;
    }
    const next = setCopyValue(site.spec, editor.target, editorValue);
    if (!await patchSpec(next, "Saved.")) return;
    setUndoStack((prev) => [...prev, site.spec]);
    setEditor(null);
  }

  async function undo() {
    if (busy || undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    if (await patchSpec(previous, "Undone.")) setUndoStack((prev) => prev.slice(0, -1));
  }

  const meta = editor ? copyFieldMeta(editor.target) : null;

  return (
    <EditContext.Provider value={editContextValue}>
      <div className="min-h-screen bg-canvas-cream font-saans text-editorial-ink">
        <div className="sticky top-0 z-[60] border-b border-white/10 bg-editorial-ink text-pure-white">
          <div className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center justify-between gap-2 px-4 py-2 md:h-14 md:flex-nowrap md:px-10 md:py-0">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={`rounded-md px-2.5 py-1 text-[10px] font-medium font-saansmono uppercase tracking-caption ${
                  isLive ? "bg-iron text-white" : "bg-pure-white/10 text-pure-white"
                }`}
              >
                {isLive ? "Live" : "Preview"}
              </span>
              <span className="hidden truncate text-[13px] font-medium text-pure-white/70 sm:block">
                {isLive ? "Your site is public" : "Not public yet"}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {isLive && site.slug ? (
                <>
                  <a
                    href={`/s/${site.slug}`}
                    className="rounded-md px-3 py-2 text-[12px] font-medium text-pure-white/75 transition-colors hover:bg-white/10 hover:text-pure-white"
                  >
                    Live site
                  </a>
                  <a
                    href={`/build/${token}/published`}
                    className="rounded-md px-3 py-2 text-[12px] font-medium text-pure-white/75 transition-colors hover:bg-white/10 hover:text-pure-white"
                  >
                    Share
                  </a>
                </>
              ) : null}
              <a
                href={`/build/${token}?review=1`}
                className="rounded-md border border-white/20 px-3 py-2 text-[12px] font-medium text-pure-white transition-colors hover:bg-white/10"
              >
                Edit answers
              </a>
              {hasSite ? (
                <>
                  <button
                    type="button"
                    onClick={() => setLooksOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/20 px-3 py-2 text-[12px] font-medium text-pure-white transition-colors hover:bg-white/10"
                  >
                    <LayoutIcon className="h-3.5 w-3.5" />
                    Looks
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-[12px] font-medium transition-colors ${
                      editing
                        ? "bg-carbon text-white"
                        : "border border-white/20 text-pure-white hover:bg-white/10"
                    }`}
                  >
                    <PencilIcon className="h-3.5 w-3.5" />
                    {editing ? "Done editing" : "Edit text"}
                  </button>
                  {undoStack.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => void undo()}
                      disabled={busy}
                      className="inline-flex items-center gap-1.5 rounded-md border border-white/20 px-3 py-2 text-[12px] font-medium text-pure-white transition-colors hover:bg-white/10 disabled:opacity-60"
                    >
                      <UndoIcon className="h-3.5 w-3.5" />
                      Undo
                    </button>
                  ) : null}
                </>
              ) : null}
              {!isLive && hasSite ? <PublishButton token={token} /> : null}
            </div>
          </div>
        </div>

        {children}

        {looksOpen ? (
          <div className="fixed inset-0 z-[70] flex items-end justify-center bg-editorial-ink/40 p-0 md:items-center md:p-6">
            <div className="w-full rounded-t-md bg-pure-white p-5 md:max-w-3xl md:rounded-md md:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-medium font-saansmono uppercase tracking-caption text-electric-violet">
                    Looks
                  </p>
                  <h2 className="mt-1 text-xl font-light tracking-[-0.03em] text-editorial-ink">
                    Pick a layout
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setLooksOpen(false)}
                  className="rounded-md border border-hairline px-3 py-1.5 text-[12px] font-medium text-graphite hover:text-editorial-ink"
                >
                  Close
                </button>
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {THEME_OPTIONS.map((option: ThemeOption) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => void changeTheme(option.id)}
                    disabled={busy}
                    className={`rounded-md border p-3 text-left transition-colors ${
                      site.spec.theme === option.id
                        ? "border-electric-violet bg-carbon/5"
                        : "border-hairline bg-pure-white hover:border-electric-violet/40"
                    }`}
                  >
                    <ThemeThumb theme={option.id} selected={site.spec.theme === option.id} />
                    <p className="mt-3 text-[14px] font-medium text-editorial-ink">{option.name}</p>
                    <p className="mt-0.5 text-[12px] leading-5 text-graphite">{option.tagline}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {editor ? (
          <div className="fixed inset-0 z-[70] flex items-end justify-center bg-editorial-ink/40 p-0 md:items-center md:p-6">
            <div className="w-full rounded-t-md bg-pure-white p-5 md:max-w-lg md:rounded-md md:p-7">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-light tracking-[-0.03em] text-editorial-ink">
                  {meta?.label}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditor(null)}
                  className="rounded-md border border-hairline px-3 py-1.5 text-[12px] font-medium text-graphite hover:text-editorial-ink"
                >
                  Close
                </button>
              </div>
              <div className="mt-4">
                {meta?.multiline ? (
                  <textarea
                    value={editorValue}
                    onChange={(e) => setEditorValue(e.target.value)}
                    rows={4}
                    maxLength={meta.maxLength}
                    className="w-full rounded-md border border-hairline bg-canvas-cream px-4 py-3 text-[15px] leading-6 text-editorial-ink focus:border-electric-violet focus:outline-none"
                  />
                ) : (
                  <input
                    type="text"
                    value={editorValue}
                    onChange={(e) => setEditorValue(e.target.value)}
                    maxLength={meta?.maxLength}
                    className="w-full rounded-md border border-hairline bg-canvas-cream px-4 py-3 text-[15px] font-medium text-editorial-ink focus:border-electric-violet focus:outline-none"
                  />
                )}
                <p className="mt-2 text-[11px] text-graphite">
                  {editorValue.trim().length} / {meta?.maxLength}
                </p>
              </div>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => void saveEdit()}
                  disabled={busy}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-md bg-carbon px-5 text-[14px] font-medium text-white transition-colors hover:bg-iron disabled:opacity-60"
                >
                  {busy ? "Saving..." : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditor(null)}
                  className="inline-flex h-11 items-center justify-center rounded-md border border-hairline px-5 text-[14px] font-medium text-graphite hover:text-editorial-ink"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {toast ? (
          <div
            role="status"
            className="fixed left-1/2 top-28 z-[80] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-md bg-editorial-ink px-4 py-3 text-center text-[13px] font-medium leading-5 text-pure-white"
          >
            {toast}
          </div>
        ) : null}
      </div>
    </EditContext.Provider>
  );
}
