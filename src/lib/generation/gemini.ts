import { GoogleGenAI } from "@google/genai";
import { TYPE_CONFIGS } from "@/lib/questions";
import type { BusinessProfile, SiteSpec } from "@/lib/schemas";
import { getAvailableSections, getPrimaryAction } from "@/lib/site";
import { normalizeSpec, parseGeneratedSpec } from "./validate";

const SYSTEM_INSTRUCTION =
  "You write short website copy for a local service business. Return only a JSON object. Never write HTML, CSS, JavaScript or Markdown. Never invent facts. Do not use digits or numbers in the copy. Do not mention phone numbers, prices, opening hours, addresses, links, email addresses, reviews, awards, years in business, staff names, certifications or guarantees. The business name, area, services, prices, hours, phone, WhatsApp and address are shown by code from the owner's answers. Write only the short headings and paragraphs around them. Use plain, warm English. Keep the copy short and clear.";

function profileFacts(profile: BusinessProfile) {
  const action = getPrimaryAction(profile);
  return {
    type: profile.type,
    typeLabel: TYPE_CONFIGS[profile.type].label,
    name: profile.name,
    area: profile.area || null,
    services: profile.services.map((service) => service.name),
    hasPrices: profile.services.some((service) => Boolean(service.price)),
    strengths: profile.strengths,
    hasHours: profile.hours.length > 0,
    hasPhone: Boolean(profile.phone),
    hasWhatsApp: Boolean(profile.whatsapp),
    hasAddress: Boolean(profile.address),
    photoCount: profile.photos.length,
    contactHint: action?.kind ?? "none",
    offerTitle: profile.offer?.title ?? null,
    availableSections: getAvailableSections(profile),
  };
}

export function buildGenerationPrompt(profile: BusinessProfile): string {
  const facts = profileFacts(profile);
  return `Write the copy for a website for this local business.

Owner facts (use only these facts):
${JSON.stringify(facts, null, 2)}

Rules:
- Return only JSON with this shape:
{
  "theme": "calm",
  "sections": ["hero", ...],
  "copy": {
    "hero": { "eyebrow": "...", "headline": "...", "body": "..." },
    "services": { "heading": "...", "intro": "..." },
    "offer": { "heading": "...", "intro": "..." },
    "about": { "heading": "...", "body": "..." },
    "gallery": { "heading": "...", "intro": "..." },
    "hours": { "heading": "...", "intro": "..." },
    "contact": { "heading": "...", "intro": "..." }
  },
  "banner": { "kind": "none", "text": "" }
}
- Include every section in availableSections, in this order: hero, services, offer, about, gallery, hours, contact. Do not include any other section.
- Include copy only for the sections you include. Hero, services, offer, gallery, hours and contact use heading and intro. About uses heading and body. Hero uses eyebrow, headline and body.
- Limits: eyebrow max 60 characters, headline max 90, hero body max 320, heading max 80, intro max 280, about body max 420.
- Do not use digits or numbers anywhere in the copy.
- Do not write HTML, Markdown, links or email addresses.
- Do not mention phone numbers, prices, opening hours, street addresses, reviews, awards, years in business, staff names, certifications or guarantees.
- The service names, prices, strengths, hours, phone, WhatsApp and address are shown by code. Do not list them again or repeat them word for word.
- If contactHint is "whatsapp", you may say "message". If it is "call", you may say "call". If it is "visit", you may say "visit" or "come in". If it is "none", do not mention a contact method.
- If offerTitle is present, write a short offer intro that fits it, but do not repeat the title.
- Theme must be "calm". Banner must be "none" with empty text.
- Use only facts in the owner facts. Do not guess or add anything else.`;
}

export async function generateWithGemini(
  profile: BusinessProfile,
  apiKey: string,
  model: string,
): Promise<SiteSpec> {
  const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: 20000 } });
  const prompt = buildGenerationPrompt(profile);
  let lastError = "The response was not valid.";

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const contents =
      attempt === 0
        ? prompt
        : `${prompt}\n\nYour previous answer was rejected: ${lastError}\nReturn only corrected JSON that follows every rule.`;
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });
    const parsed = parseGeneratedSpec(response.text);
    if (parsed.ok) return normalizeSpec(profile, parsed.spec);
    lastError = parsed.error;
  }

  throw new Error(`Gemini returned an invalid site spec: ${lastError}`);
}
