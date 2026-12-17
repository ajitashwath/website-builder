import type { ThemeId } from "./schemas";

export type ThemeOption = {
  id: ThemeId;
  name: string;
  tagline: string;
  description: string;
};

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: "calm",
    name: "Calm",
    tagline: "Soft and simple",
    description: "Warm colors, rounded cards and one clear column.",
  },
  {
    id: "editorial",
    name: "Editorial",
    tagline: "Like a small magazine",
    description: "Serif headlines, fine rules and calm columns.",
  },
  {
    id: "bold",
    name: "Bold",
    tagline: "Strong and direct",
    description: "Big type, high contrast and blocks of color.",
  },
];

export function getThemeName(id: ThemeId): string {
  return THEME_OPTIONS.find((option) => option.id === id)?.name ?? "Calm";
}
