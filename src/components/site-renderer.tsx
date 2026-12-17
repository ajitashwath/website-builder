import type { ComponentType } from "react";
import type { Site, ThemeId } from "@/lib/schemas";
import { CalmSite } from "./themes/calm";
import { EditorialSite } from "./themes/editorial";
import { BoldSite } from "./themes/bold";

const THEMES: Record<ThemeId, ComponentType<{ site: Site; editable?: boolean }>> = {
  calm: CalmSite,
  editorial: EditorialSite,
  bold: BoldSite,
};

export function SiteRenderer({ site, editable = false }: { site: Site; editable?: boolean }) {
  const Theme = THEMES[site.spec.theme];
  return <Theme site={site} editable={editable} />;
}