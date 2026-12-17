import { z } from "zod";

export const businessTypeSchema = z.enum(["salon", "clinic", "tutor", "repair"]);
export const themeIdSchema = z.enum(["calm", "editorial", "bold"]);
export const sectionIdSchema = z.enum([
  "hero",
  "services",
  "about",
  "gallery",
  "hours",
  "contact",
  "offer",
]);
export const mainActionSchema = z.enum(["call", "whatsapp", "visit"]);
export const daySchema = z.enum(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]);

export const serviceSchema = z.object({
  name: z.string().trim().min(1).max(80),
  price: z.string().trim().min(1).max(40).optional(),
});

export const hoursEntrySchema = z.object({
  day: daySchema,
  open: z.string().regex(/^\d{2}:\d{2}$/),
  close: z.string().regex(/^\d{2}:\d{2}$/),
});

export const photoSchema = z.object({
  url: z.string().min(1).max(1000),
  alt: z.string().trim().max(160).default(""),
});

export const offerSchema = z.object({
  title: z.string().trim().min(1).max(80),
  body: z.string().trim().min(1).max(240),
});

const optionalTextSchema = (max: number) => z.string().trim().min(1).max(max).optional();

export const businessProfileSchema = z.object({
  type: businessTypeSchema,
  name: z.string().trim().max(80).default(""),
  area: z.string().trim().max(80).default(""),
  services: z.array(serviceSchema).max(12).default([]),
  hours: z.array(hoursEntrySchema).max(7).default([]),
  phone: optionalTextSchema(40),
  whatsapp: optionalTextSchema(40),
  address: optionalTextSchema(160),
  photos: z.array(photoSchema).max(8).default([]),
  strengths: z.array(z.string().trim().min(1).max(70)).max(5).default([]),
  mainAction: mainActionSchema,
  offer: offerSchema.optional(),
});

export const heroCopySchema = z.object({
  eyebrow: z.string().trim().min(1).max(60),
  headline: z.string().trim().min(1).max(90),
  body: z.string().trim().min(1).max(320),
});

export const sectionCopySchema = z.object({
  heading: z.string().trim().min(1).max(80),
  intro: z.string().trim().min(1).max(280).optional(),
});

export const aboutCopySchema = z.object({
  heading: z.string().trim().min(1).max(80),
  body: z.string().trim().min(1).max(420),
});

export const bannerSchema = z
  .object({
    kind: z.enum(["none", "notice", "closed"]),
    text: z.string().trim().max(140).default(""),
    until: z.string().optional(),
  })
  .superRefine((banner, ctx) => {
    if (banner.kind !== "none" && banner.text.length === 0) {
      ctx.addIssue({ code: "custom", path: ["text"], message: "Banner text is required" });
    }
    if (banner.kind === "closed" && !banner.until) {
      ctx.addIssue({ code: "custom", path: ["until"], message: "Closed banner needs an end time" });
    }
  });

export const siteSpecSchema = z
  .object({
    theme: themeIdSchema,
    sections: z.array(sectionIdSchema).min(1).max(7),
    copy: z.object({
      hero: heroCopySchema,
      services: sectionCopySchema.optional(),
      about: aboutCopySchema.optional(),
      gallery: sectionCopySchema.optional(),
      hours: sectionCopySchema.optional(),
      contact: sectionCopySchema.optional(),
      offer: sectionCopySchema.optional(),
    }),
    banner: bannerSchema.default({ kind: "none", text: "" }),
  })
  .superRefine((spec, ctx) => {
    if (!spec.sections.includes("hero")) {
      ctx.addIssue({ code: "custom", path: ["sections"], message: "Hero section is required" });
    }
    const seen = new Set<string>();
    spec.sections.forEach((section, index) => {
      if (seen.has(section)) {
        ctx.addIssue({
          code: "custom",
          path: ["sections", index],
          message: `Duplicate section: ${section}`,
        });
      }
      seen.add(section);
      if (!spec.copy[section]) {
        ctx.addIssue({
          code: "custom",
          path: ["copy", section],
          message: `Missing copy for section: ${section}`,
        });
      }
    });
  });

const slugSchema = z
  .string()
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase words with hyphens");

export const draftSchema = z.object({
  step: z.number().int().min(0).max(20).default(0),
});

export const generationSourceSchema = z.enum(["gemini", "mock", "template"]);

export const generationSchema = z.object({
  source: generationSourceSchema,
  model: z.string().trim().max(80).optional(),
  generatedAt: z.string(),
});

export const siteSchema = z
  .object({
    slug: slugSchema.optional(),
    editToken: z.string().min(8),
    profile: businessProfileSchema,
    spec: siteSpecSchema,
    published: z.boolean(),
    draft: draftSchema.optional(),
    generation: generationSchema.optional(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .superRefine((site, ctx) => {
    if (site.published && !site.slug) {
      ctx.addIssue({ code: "custom", path: ["slug"], message: "Published sites need a slug" });
    }
    if (site.published && site.profile.name.length === 0) {
      ctx.addIssue({ code: "custom", path: ["profile", "name"], message: "Published sites need a name" });
    }
  });

export type BusinessType = z.infer<typeof businessTypeSchema>;
export type ThemeId = z.infer<typeof themeIdSchema>;
export type SectionId = z.infer<typeof sectionIdSchema>;
export type MainAction = z.infer<typeof mainActionSchema>;
export type Day = z.infer<typeof daySchema>;
export type Service = z.infer<typeof serviceSchema>;
export type HoursEntry = z.infer<typeof hoursEntrySchema>;
export type Photo = z.infer<typeof photoSchema>;
export type Offer = z.infer<typeof offerSchema>;
export type BusinessProfile = z.infer<typeof businessProfileSchema>;
export type HeroCopy = z.infer<typeof heroCopySchema>;
export type SectionCopy = z.infer<typeof sectionCopySchema>;
export type AboutCopy = z.infer<typeof aboutCopySchema>;
export type Banner = z.infer<typeof bannerSchema>;
export type SiteSpec = z.infer<typeof siteSpecSchema>;
export type Draft = z.infer<typeof draftSchema>;
export type GenerationSource = z.infer<typeof generationSourceSchema>;
export type Generation = z.infer<typeof generationSchema>;
export type Site = z.infer<typeof siteSchema>;
