import type { BusinessProfile, BusinessType, SiteSpec } from "@/lib/schemas";
import { siteSpecSchema } from "@/lib/schemas";
import { getAvailableSections, getPrimaryAction } from "@/lib/site";

type ActionKind = "call" | "whatsapp" | "visit" | null;

type TemplateCopy = {
  eyebrowPrefix: string;
  headline: string;
  heroBody: (kind: ActionKind) => string;
  servicesHeading: string;
  servicesIntro: (hasPrices: boolean) => string;
  aboutHeading: string;
  aboutBody: string;
  galleryHeading: string;
  galleryIntro: (area: string) => string;
  hoursHeading: string;
  hoursIntro: (kind: ActionKind) => string;
  contactHeading: string;
  contactIntro: string;
  offerHeading: string;
  offerIntro: string;
};

function hoursIntro(kind: ActionKind): string {
  if (kind === "whatsapp") return "Message ahead to find a time that works.";
  if (kind === "call") return "Call ahead to find a time that works.";
  return "Find a time that works for you.";
}

const TEMPLATES: Record<BusinessType, TemplateCopy> = {
  salon: {
    eyebrowPrefix: "Hair studio",
    headline: "Hair that feels like you.",
    heroBody: (kind) => {
      const base = "A calm studio for cuts, color and easy care.";
      if (kind === "call") return `${base} Call to find a time that works.`;
      if (kind === "whatsapp") return `${base} Message to find a time that works.`;
      if (kind === "visit") return `${base} Come in or call ahead.`;
      return base;
    },
    servicesHeading: "What I do",
    servicesIntro: (hasPrices) =>
      hasPrices
        ? "Simple services with clear starting prices. We confirm the final price before we begin."
        : "Choose what you need. We can talk through the best option for your hair.",
    aboutHeading: "A slower kind of salon",
    aboutBody:
      "We start with a short chat about your hair and what you want. From there, we plan a cut, color or care routine that suits your day.",
    galleryHeading: "The studio",
    galleryIntro: (area) => (area ? `A look inside the studio in ${area}.` : "A look inside the studio."),
    hoursHeading: "Opening hours",
    hoursIntro,
    contactHeading: "Come and say hello",
    contactIntro: "Use the details below to ask a question or find a time.",
    offerHeading: "A little thank you",
    offerIntro: "A small extra for our clients.",
  },
  clinic: {
    eyebrowPrefix: "Clinic",
    headline: "Care that takes time to listen.",
    heroBody: (kind) => {
      const base = "Friendly appointments for you and your family.";
      if (kind === "call") return `${base} Call to ask about a visit.`;
      if (kind === "whatsapp") return `${base} Message to ask about a visit.`;
      if (kind === "visit") return `${base} Come in or call ahead.`;
      return base;
    },
    servicesHeading: "How we can help",
    servicesIntro: (hasPrices) =>
      hasPrices
        ? "Choose the visit you need. Clear starting prices are shown, and we confirm costs before any care."
        : "Choose the visit you need. We will explain what to expect before you come in.",
    aboutHeading: "What a visit is like",
    aboutBody:
      "We start by listening to what is going on. Then we explain the options in plain words and help you choose the next step.",
    galleryHeading: "The clinic",
    galleryIntro: (area) => (area ? `A look inside the clinic in ${area}.` : "A look inside the clinic."),
    hoursHeading: "Opening hours",
    hoursIntro,
    contactHeading: "Get in touch",
    contactIntro: "Use the details below to ask a question or book a visit.",
    offerHeading: "A little thank you",
    offerIntro: "A small extra for our patients.",
  },
  tutor: {
    eyebrowPrefix: "Tutoring",
    headline: "A steady hand with school work.",
    heroBody: (kind) => {
      const base = "One-to-one lessons at a pace that fits.";
      if (kind === "call") return `${base} Call to ask about a time.`;
      if (kind === "whatsapp") return `${base} Message to ask about a time.`;
      if (kind === "visit") return `${base} Come in or call to ask about a time.`;
      return base;
    },
    servicesHeading: "Lessons",
    servicesIntro: (hasPrices) =>
      hasPrices
        ? "Choose the support you need. Prices are shown beside each lesson."
        : "Choose the support you need. Ask about a time that works for your family.",
    aboutHeading: "Small steps, made clear",
    aboutBody:
      "We start where your child is now. Lessons move one step at a time, with time to practice and ask questions.",
    galleryHeading: "Where lessons happen",
    galleryIntro: (area) => (area ? `A quiet place to learn in ${area}.` : "A quiet place to learn."),
    hoursHeading: "Lesson times",
    hoursIntro: () => "Find a time that works for your family.",
    contactHeading: "Book a first chat",
    contactIntro: "Send a message with the subject and year group you would like help with.",
    offerHeading: "A little thank you",
    offerIntro: "A small extra for new students.",
  },
  repair: {
    eyebrowPrefix: "Repair shop",
    headline: "Fixed right, without the runaround.",
    heroBody: (kind) => {
      const base = "Straightforward repairs for everyday items.";
      if (kind === "call") return `${base} Call the shop for a clear answer on what you need.`;
      if (kind === "whatsapp") return `${base} Message the shop for a clear answer on what you need.`;
      if (kind === "visit") return `${base} Bring it in or call ahead.`;
      return base;
    },
    servicesHeading: "Repairs and prices",
    servicesIntro: (hasPrices) =>
      hasPrices
        ? "Starting prices for common jobs. You get a firm quote before any work starts."
        : "Common jobs we can help with. Ask for a clear quote before any work starts.",
    aboutHeading: "What to expect",
    aboutBody:
      "We look at the item first and explain what we find. You get a clear answer before any work starts.",
    galleryHeading: "Inside the workshop",
    galleryIntro: (area) => (area ? `A look around the workshop in ${area}.` : "A look around the workshop."),
    hoursHeading: "When we are open",
    hoursIntro,
    contactHeading: "Bring it in",
    contactIntro: "Use the details below to ask about a repair or a time.",
    offerHeading: "A little thank you",
    offerIntro: "A small extra for our customers.",
  },
};

function fitEyebrow(prefix: string, area: string): string {
  if (!area) return prefix;
  const withArea = `${prefix} in ${area}`;
  return withArea.length <= 60 ? withArea : prefix;
}

export function templateSpec(profile: BusinessProfile): SiteSpec {
  const template = TEMPLATES[profile.type];
  const available = getAvailableSections(profile);
  const actionKind = getPrimaryAction(profile)?.kind ?? null;
  const hasPrices = profile.services.some((service) => Boolean(service.price));

  const copy: SiteSpec["copy"] = {
    hero: {
      eyebrow: fitEyebrow(template.eyebrowPrefix, profile.area),
      headline: template.headline,
      body: template.heroBody(actionKind),
    },
  };

  if (available.includes("services")) {
    copy.services = {
      heading: template.servicesHeading,
      intro: template.servicesIntro(hasPrices),
    };
  }
  if (available.includes("offer")) {
    copy.offer = {
      heading: template.offerHeading,
      intro: template.offerIntro,
    };
  }
  if (available.includes("about")) {
    copy.about = {
      heading: template.aboutHeading,
      body: template.aboutBody,
    };
  }
  if (available.includes("gallery")) {
    copy.gallery = {
      heading: template.galleryHeading,
      intro: template.galleryIntro(profile.area),
    };
  }
  if (available.includes("hours")) {
    copy.hours = {
      heading: template.hoursHeading,
      intro: template.hoursIntro(actionKind),
    };
  }
  if (available.includes("contact")) {
    copy.contact = {
      heading: template.contactHeading,
      intro: template.contactIntro,
    };
  }

  return siteSpecSchema.parse({
    theme: "calm",
    sections: available,
    copy,
    banner: { kind: "none", text: "" },
  });
}
