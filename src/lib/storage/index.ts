import { localStore } from "./local";
import { supabaseStore } from "./supabase";
import type { SiteStore } from "./types";

export function getStore(): SiteStore {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? supabaseStore : localStore;
}

export type { PhotoUpload, SiteStore } from "./types";
