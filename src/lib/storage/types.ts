import type { Site } from "@/lib/schemas";

export type PhotoUpload = {
  bytes: ArrayBuffer;
  contentType: "image/jpeg" | "image/png" | "image/webp";
  ext: string;
};

export interface SiteStore {
  listPublished(): Promise<Site[]>;
  getPublishedBySlug(slug: string): Promise<Site | null>;
  getBySlug(slug: string): Promise<Site | null>;
  getByEditToken(token: string): Promise<Site | null>;
  save(site: Site): Promise<void>;
  saveIfCurrent(site: Site, updatedAt: string): Promise<boolean>;
  putPhoto(photo: PhotoUpload): Promise<{ url: string }>;
}
