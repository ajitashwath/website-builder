import { NextResponse } from "next/server";
import { z } from "zod";
import { templateSpec } from "@/lib/generation/template";
import { bannerSchema, hoursEntrySchema, offerSchema, siteSchema } from "@/lib/schemas";
import { SECTION_ORDER } from "@/lib/site";
import { getStore } from "@/lib/storage";

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const updateSchema = z.discriminatedUnion("field", [
  z.object({ field: z.literal("banner"), value: bannerSchema.refine(
    (banner) => banner.kind !== "closed" || Number.isFinite(Date.parse(banner.until ?? "")),
  ) }),
  z.object({ field: z.literal("offer"), value: offerSchema.nullable() }),
  z.object({ field: z.literal("prices"), value: z.array(z.string().trim().max(40)).max(12) }),
  z.object({ field: z.literal("hours"), value: z.array(hoursEntrySchema.extend({ open: time, close: time })).max(7)
    .refine((hours) => new Set(hours.map((entry) => entry.day)).size === hours.length) }),
]);

export async function PATCH(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check the fields and try again." }, { status: 400 });
  const store = getStore();
  const site = await store.getByEditToken(token);
  if (!site?.published) return NextResponse.json({ error: "Live site unavailable." }, { status: 404 });
  if (request.headers.get("if-match") !== site.updatedAt) {
    return NextResponse.json({ error: "Your site has changed. Reload the dashboard before saving." }, { status: 409 });
  }
  const update = parsed.data;
  const profile = { ...site.profile };
  const spec = { ...site.spec, copy: { ...site.spec.copy } };
  switch (update.field) {
    case "banner":
      spec.banner = update.value;
      break;
    case "prices":
      if (profile.services.length !== update.value.length) {
        return NextResponse.json({ error: "Reload the service list and try again." }, { status: 409 });
      }
      profile.services = profile.services.map((service, i) => ({ ...service, price: update.value[i] || undefined }));
      break;
    case "hours":
      profile.hours = update.value;
      break;
    case "offer":
      profile.offer = update.value ?? undefined;
      break;
  }
  if (update.field === "hours" || update.field === "offer") {
    const field = update.field;
    const defaults = templateSpec(profile);
    const sections = new Set(spec.sections);
    if (defaults.sections.includes(field)) {
      sections.add(field);
      spec.copy[field] ??= defaults.copy[field];
    } else {
      sections.delete(field);
    }
    spec.sections = SECTION_ORDER.filter((id) => sections.has(id));
  }
  const updatedAt = new Date(Math.max(Date.now(), Date.parse(site.updatedAt) + 1)).toISOString();
  const saved = await store.saveIfCurrent(siteSchema.parse({ ...site, profile, spec, updatedAt }), site.updatedAt);
  if (!saved) return NextResponse.json({ error: "Your site has changed. Reload before saving." }, { status: 409 });
  return NextResponse.json({ updatedAt });
}
