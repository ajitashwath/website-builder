import { localStore } from "./local";
import type { SiteStore } from "./types";

export const store: SiteStore = localStore;
export type { SiteStore };
