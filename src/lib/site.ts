import type {
  BusinessProfile,
  BusinessType,
  Day,
  HoursEntry,
  MainAction,
  Photo,
  SectionId,
  SiteSpec,
} from "./schemas";

export const BUSINESS_TYPE_LABELS: Record<BusinessType, string> = {
  salon: "Salon",
  clinic: "Clinic",
  tutor: "Tutor",
  repair: "Repair shop",
};

export const DAY_LABELS: Record<Day, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

export type SiteAction = {
  kind: MainAction;
  label: string;
  ariaLabel: string;
  href: string;
  external: boolean;
};

export type ContactRow = {
  kind: MainAction;
  label: string;
  value: string;
  href: string;
  external: boolean;
};

function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

function whatsAppHref(profile: BusinessProfile): string | null {
  if (!profile.whatsapp) return null;
  const digits = profile.whatsapp.replace(/[^\d]/g, "");
  if (!digits) return null;
  const text = encodeURIComponent(
    `Hi ${profile.name}, I found your website and would like to ask about your services.`,
  );
  return `https://wa.me/${digits}?text=${text}`;
}

function mapsHref(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

export function getCallAction(profile: BusinessProfile): SiteAction | null {
  if (!profile.phone) return null;
  return {
    kind: "call",
    label: "Call now",
    ariaLabel: `Call ${profile.name}`,
    href: phoneHref(profile.phone),
    external: false,
  };
}

export function getWhatsAppAction(profile: BusinessProfile): SiteAction | null {
  const href = whatsAppHref(profile);
  if (!href) return null;
  return {
    kind: "whatsapp",
    label: "Message on WhatsApp",
    ariaLabel: `Message ${profile.name} on WhatsApp`,
    href,
    external: true,
  };
}

export function getVisitAction(profile: BusinessProfile): SiteAction | null {
  if (!profile.address) return null;
  return {
    kind: "visit",
    label: "Get directions",
    ariaLabel: `Get directions to ${profile.name}`,
    href: mapsHref(profile.address),
    external: true,
  };
}

export function getPrimaryAction(profile: BusinessProfile): SiteAction | null {
  if (profile.mainAction === "visit") {
    const visit = getVisitAction(profile);
    if (visit) return visit;
    const call = getCallAction(profile);
    if (call) return { ...call, label: "Call for address" };
    const whatsapp = getWhatsAppAction(profile);
    return whatsapp ? { ...whatsapp, label: "WhatsApp for address" } : null;
  }
  if (profile.mainAction === "call") {
    return getCallAction(profile) ?? getWhatsAppAction(profile) ?? getVisitAction(profile);
  }
  return getWhatsAppAction(profile) ?? getCallAction(profile) ?? getVisitAction(profile);
}

export function getQuickAction(
  profile: BusinessProfile,
  primary: SiteAction,
): SiteAction | null {
  if (primary.kind === "call") {
    return getWhatsAppAction(profile) ?? getVisitAction(profile);
  }
  if (primary.kind === "whatsapp") {
    return getCallAction(profile) ?? getVisitAction(profile);
  }
  return getCallAction(profile) ?? getWhatsAppAction(profile);
}

export function getContactRows(profile: BusinessProfile): ContactRow[] {
  const rows: ContactRow[] = [];
  if (profile.phone) {
    rows.push({
      kind: "call",
      label: "Call",
      value: profile.phone,
      href: phoneHref(profile.phone),
      external: false,
    });
  }
  const whatsappHref = whatsAppHref(profile);
  if (profile.whatsapp && whatsappHref) {
    rows.push({
      kind: "whatsapp",
      label: "WhatsApp",
      value: profile.whatsapp,
      href: whatsappHref,
      external: true,
    });
  }
  if (profile.address) {
    rows.push({
      kind: "visit",
      label: "Visit",
      value: profile.address,
      href: mapsHref(profile.address),
      external: true,
    });
  }
  return rows;
}

export function getActiveBanner(
  banner: SiteSpec["banner"],
  now: Date = new Date(),
): { kind: "notice" | "closed"; text: string } | null {
  if (banner.kind === "none" || !banner.text) return null;
  if (banner.kind === "closed") {
    const until = banner.until ? Date.parse(banner.until) : Number.NaN;
    if (!Number.isFinite(until) || until <= now.getTime()) return null;
  }
  return { kind: banner.kind, text: banner.text };
}

export const SECTION_ORDER: SectionId[] = [
  "hero",
  "services",
  "offer",
  "about",
  "gallery",
  "hours",
  "contact",
];

export function getAvailableSections(profile: BusinessProfile): SectionId[] {
  const available: Record<SectionId, boolean> = {
    hero: true,
    services: profile.services.length > 0,
    about: profile.strengths.length > 0,
    gallery: profile.photos.length > 1,
    hours: profile.hours.length > 0,
    contact: Boolean(profile.phone || profile.whatsapp || profile.address),
    offer: Boolean(profile.offer),
  };
  return SECTION_ORDER.filter((section) => available[section]);
}

export function getRenderableSections(
  profile: BusinessProfile,
  spec: SiteSpec,
): SectionId[] {
  const available = new Set(getAvailableSections(profile));
  return spec.sections.filter((section) => available.has(section) && Boolean(spec.copy[section]));
}

export function getPhotoAlt(profile: BusinessProfile, photo: Photo): string {
  return photo.alt || `${profile.name} photo`;
}

export function formatTime(value: string): string {
  const [hourText, minuteText] = value.split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return value;
  const period = hour >= 12 ? "pm" : "am";
  const hour12 = hour % 12 || 12;
  return minute === 0 ? `${hour12} ${period}` : `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
}

export function formatHours(entry: HoursEntry): string {
  return `${formatTime(entry.open)} to ${formatTime(entry.close)}`;
}
