import type { SiteSpec } from "./schemas";

export type CopyTarget =
  | { section: "hero"; field: "eyebrow" | "headline" | "body" }
  | { section: "services" | "offer" | "gallery" | "hours" | "contact"; field: "heading" | "intro" }
  | { section: "about"; field: "heading" | "body" }
  | { section: "banner"; field: "text" };

export type CopyFieldMeta = {
  label: string;
  maxLength: number;
  multiline: boolean;
  allowEmpty: boolean;
};

export function copyFieldMeta(target: CopyTarget): CopyFieldMeta {
  if (target.section === "banner") {
    return { label: "Banner text", maxLength: 140, multiline: true, allowEmpty: false };
  }
  if (target.section === "hero") {
    if (target.field === "eyebrow") {
      return { label: "Small line above the headline", maxLength: 60, multiline: false, allowEmpty: false };
    }
    if (target.field === "headline") {
      return { label: "Headline", maxLength: 90, multiline: false, allowEmpty: false };
    }
    return { label: "Intro paragraph", maxLength: 320, multiline: true, allowEmpty: false };
  }
  if (target.section === "about") {
    if (target.field === "heading") {
      return { label: "About heading", maxLength: 80, multiline: false, allowEmpty: false };
    }
    return { label: "About paragraph", maxLength: 420, multiline: true, allowEmpty: false };
  }
  const labels: Record<typeof target.section, string> = {
    services: "Services",
    offer: "Offer",
    gallery: "Photos",
    hours: "Hours",
    contact: "Contact",
  };
  const sectionLabel = labels[target.section];
  if (target.field === "heading") {
    return { label: `${sectionLabel} heading`, maxLength: 80, multiline: false, allowEmpty: false };
  }
  return { label: `${sectionLabel} intro`, maxLength: 280, multiline: true, allowEmpty: true };
}

export function setCopyValue(spec: SiteSpec, target: CopyTarget, value: string): SiteSpec {
  const trimmed = value.trim();
  if (target.section === "banner") {
    return { ...spec, banner: { ...spec.banner, text: trimmed } };
  }
  if (target.section === "hero") {
    return {
      ...spec,
      copy: { ...spec.copy, hero: { ...spec.copy.hero, [target.field]: trimmed } },
    };
  }
  if (target.section === "about") {
    const about = spec.copy.about;
    if (!about) return spec;
    return {
      ...spec,
      copy: { ...spec.copy, about: { ...about, [target.field]: trimmed } },
    };
  }
  const sectionCopy = spec.copy[target.section];
  if (!sectionCopy) return spec;
  if (target.field === "intro" && !trimmed) {
    const nextCopy = { ...sectionCopy };
    delete nextCopy.intro;
    return { ...spec, copy: { ...spec.copy, [target.section]: nextCopy } };
  }
  return {
    ...spec,
    copy: { ...spec.copy, [target.section]: { ...sectionCopy, [target.field]: trimmed } },
  };
}
