import type { BusinessProfile, GenerationSource, SiteSpec } from "@/lib/schemas";
import { generateWithGemini } from "./gemini";
import { templateSpec } from "./template";

export type GenerationResult = {
  spec: SiteSpec;
  source: GenerationSource;
  model?: string;
};

const DEFAULT_MODEL = "gemini-3.8-flash";

export async function generateSiteSpec(profile: BusinessProfile): Promise<GenerationResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return { spec: templateSpec(profile), source: "mock" };
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  try {
    const spec = await generateWithGemini(profile, apiKey, model);
    return { spec, source: "gemini", model };
  } catch (error) {
    console.error("Gemini generation failed. Using template copy.", error);
    return { spec: templateSpec(profile), source: "template", model };
  }
}
