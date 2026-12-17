import { randomBytes } from "node:crypto";
import type { SiteStore } from "@/lib/storage";

export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");
}

export async function uniqueSlug(
  store: SiteStore,
  base: string,
  currentToken: string,
): Promise<string> {
  let candidate = base;
  for (let index = 2; index < 100; index += 1) {
    const existing = await store.getBySlug(candidate);
    if (!existing || existing.editToken === currentToken) return candidate;
    candidate = `${base}-${index}`;
  }
  return `${base}-${randomBytes(3).toString("hex")}`;
}
