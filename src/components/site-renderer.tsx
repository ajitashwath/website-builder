import type { ComponentType } from "react";
import type { Site, ThemeId } from "@/lib/schemas";
import { CalmSite } from "./themes/calm";

const THEMES: Record<ThemeId, ComponentType<{ site: Site }>> = {
  calm: CalmSite,
  editorial: CalmSite,
  bold: CalmSite,
};

export function SiteRenderer({ site }: { site: Site }) {
  const Theme = THEMES[site.spec.theme];
  return <Theme site={site} />;
}
