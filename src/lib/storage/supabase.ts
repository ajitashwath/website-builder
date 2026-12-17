import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { siteSchema } from "@/lib/schemas";
import type { SiteStore } from "./types";

let cached: SupabaseClient | null = null;

function db(): SupabaseClient {
  if (cached) return cached;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase is not configured");
  cached = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}

function check(error: { message: string } | null, action: string): void {
  if (error) throw new Error(`Supabase ${action} failed: ${error.message}`);
}

export const supabaseStore: SiteStore = {
  async listPublished() {
    const { data, error } = await db()
      .from("sites")
      .select("data")
      .eq("published", true)
      .order("updated_at", { ascending: true });
    check(error, "list");
    return (data ?? []).map((row) => siteSchema.parse(row.data));
  },

  async getPublishedBySlug(slug) {
    const { data, error } = await db()
      .from("sites")
      .select("data")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    check(error, "read");
    return data ? siteSchema.parse(data.data) : null;
  },

  async getBySlug(slug) {
    const { data, error } = await db()
      .from("sites")
      .select("data")
      .eq("slug", slug)
      .maybeSingle();
    check(error, "read");
    return data ? siteSchema.parse(data.data) : null;
  },

  async getByEditToken(token) {
    const { data, error } = await db()
      .from("sites")
      .select("data")
      .eq("edit_token", token)
      .maybeSingle();
    check(error, "read");
    return data ? siteSchema.parse(data.data) : null;
  },

  async save(site) {
    const parsed = siteSchema.parse(site);
    const { error } = await db()
      .from("sites")
      .upsert(
        {
          edit_token: parsed.editToken,
          slug: parsed.slug ?? null,
          published: parsed.published,
          data: parsed,
          updated_at: parsed.updatedAt,
        },
        { onConflict: "edit_token" },
      );
    check(error, "save");
  },

  async saveIfCurrent(site, updatedAt) {
    const parsed = siteSchema.parse(site);
    const { data, error } = await db().from("sites")
      .update({ data: parsed, updated_at: parsed.updatedAt })
      .eq("edit_token", parsed.editToken)
      .eq("data->>updatedAt", updatedAt)
      .select("edit_token");
    check(error, "dashboard save");
    return data?.length === 1;
  },

  async putPhoto(photo) {
    const bucket = process.env.SUPABASE_PHOTOS_BUCKET || "photos";
    const day = new Date().toISOString().slice(0, 10);
    const path = `${day}/${randomUUID()}.${photo.ext}`;
    const upload = await db()
      .storage.from(bucket)
      .upload(path, photo.bytes, { contentType: photo.contentType, upsert: false });
    check(upload.error, "upload");
    const { data } = db().storage.from(bucket).getPublicUrl(path);
    return { url: data.publicUrl };
  },
};
