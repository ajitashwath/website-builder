import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { seedSites } from "@/data/seeds";
import { siteSchema, type Site } from "@/lib/schemas";
import type { SiteStore } from "./types";

function dataDir(): string {
  return process.env.SHYFT_DATA_DIR || path.join(process.cwd(), ".data");
}

function sitesFile(): string {
  return path.join(dataDir(), "sites.json");
}

async function readSites(): Promise<Site[]> {
  try {
    const raw = await fs.readFile(sitesFile(), "utf8");
    return siteSchema.array().parse(JSON.parse(raw));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return seedSites;
    throw error;
  }
}

async function writeSites(sites: Site[]): Promise<void> {
  await fs.mkdir(dataDir(), { recursive: true });
  await fs.writeFile(sitesFile(), JSON.stringify(sites, null, 2), "utf8");
}

let saveQueue: Promise<void> = Promise.resolve();

export const localStore: SiteStore = {
  async listPublished() {
    const sites = await readSites();
    return sites.filter((site) => site.published && site.slug);
  },

  async getPublishedBySlug(slug) {
    const sites = await readSites();
    return sites.find((site) => site.published && site.slug === slug) ?? null;
  },

  async getByEditToken(token) {
    const sites = await readSites();
    return sites.find((site) => site.editToken === token) ?? null;
  },

  async save(site) {
    const parsed = siteSchema.parse(site);
    const run = saveQueue.then(async () => {
      const sites = await readSites();
      const index = sites.findIndex((item) => item.editToken === parsed.editToken);
      if (index === -1) {
        sites.push(parsed);
      } else {
        sites[index] = parsed;
      }
      await writeSites(sites);
    });
    saveQueue = run.catch(() => undefined);
    await run;
  },

  async putPhoto(photo) {
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    const filename = `${randomUUID()}.${photo.ext}`;
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(path.join(uploadsDir, filename), Buffer.from(photo.bytes));
    return { url: `/uploads/${filename}` };
  },
};
