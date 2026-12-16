import type { Site } from "@/lib/schemas";

export interface SiteStore {
  listPublished(): Promise<Site[]>;
  getPublishedBySlug(slug: string): Promise<Site | null>;
  getByEditToken(token: string): Promise<Site | null>;
  save(site: Site): Promise<void>;
}
