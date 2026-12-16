import type { BusinessProfile, SiteSpec } from "@/lib/schemas";
import { siteSpecSchema } from "@/lib/schemas";
import { getAvailableSections } from "@/lib/site";
import { templateSpec } from "./template";

export type ParseResult =
  | { ok: true; spec: SiteSpec }
  | { ok: false; error: string };

function collectStrings(value: unknown, out: string[]): void {
  if (typeof value === "string") {
    out.push(value);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectStrings(item, out));
    return;
  }
  if (value && typeof value === "object") {
    Object.values(value).forEach((item) => collectStrings(item, out));
  }
}

function unsafeCopyReason(copy: SiteSpec["copy"]): string | null {
  const strings: string[] = [];
  collectStrings(copy, strings);
  for (const text of strings) {
    if (/[<>]/.test(text)) return "HTML or angle brackets";
    if (/\d/.test(text)) return "digits or numbers";
    if (/(https?:\/\/|www\.)/i.test(text)) return "links";
    if (/@/.test(text)) return "email addresses";
  }
  return null;
}

export function parseGeneratedSpec(text: string | undefined): ParseResult {
  if (!text || !text.trim()) {
    return { ok: false, error: "The response was empty." };
  }
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: "The response was not valid JSON." };
  }
  const parsed = siteSpecSchema.safeParse(json);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const path = issue.path.length > 0 ? issue.path.join(".") : "spec";
    return { ok: false, error: `${path}: ${issue.message}` };
  }
  const unsafe = unsafeCopyReason(parsed.data.copy);
  if (unsafe) {
    return { ok: false, error: `Copy must not contain ${unsafe}.` };
  }
  return { ok: true, spec: parsed.data };
}

export function normalizeSpec(profile: BusinessProfile, raw: SiteSpec): SiteSpec {
  const template = templateSpec(profile);
  const available = getAvailableSections(profile);
  const copy: SiteSpec["copy"] = { hero: raw.copy.hero };

  if (available.includes("services")) {
    copy.services = raw.copy.services ?? template.copy.services;
  }
  if (available.includes("offer")) {
    copy.offer = raw.copy.offer ?? template.copy.offer;
  }
  if (available.includes("about")) {
    copy.about = raw.copy.about ?? template.copy.about;
  }
  if (available.includes("gallery")) {
    copy.gallery = raw.copy.gallery ?? template.copy.gallery;
  }
  if (available.includes("hours")) {
    copy.hours = raw.copy.hours ?? template.copy.hours;
  }
  if (available.includes("contact")) {
    copy.contact = raw.copy.contact ?? template.copy.contact;
  }

  return siteSpecSchema.parse({
    theme: "calm",
    sections: available,
    copy,
    banner: { kind: "none", text: "" },
  });
}
