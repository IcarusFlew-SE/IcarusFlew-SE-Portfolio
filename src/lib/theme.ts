// Theme choice: "system" follows the OS (no data-theme); light/dark are saved overrides.
export type Theme = "system" | "light" | "dark";
const ORDER: Theme[] = ["system", "light", "dark"];

export const parseTheme = (v: string | null): Theme =>
  v === "light" || v === "dark" ? v : "system";

export const nextTheme = (t: Theme): Theme =>
  ORDER[(ORDER.indexOf(t) + 1) % ORDER.length];

// Visible labels: the light theme is the fresco, the dark one the chiaroscuro.
export const THEME_LABEL: Record<Theme, string> = {
  system: "Auto",
  light: "Light",
  dark: "Dark",
};
