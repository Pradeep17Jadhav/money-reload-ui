import type { ThemePreference } from "@/types/AuthTypes";

/** Where a guest's choice is kept. Signed-in users also save it on their account. */
export const THEME_STORAGE_KEY = "mr-theme";

export const THEME_PREFERENCES: readonly ThemePreference[] = [
  "system",
  "light",
  "dark",
];

export const THEME_LABELS: Record<ThemePreference, string> = {
  system: "System default",
  light: "Light",
  dark: "Dark",
};

export const isThemePreference = (value: unknown): value is ThemePreference =>
  value === "system" || value === "light" || value === "dark";

/** The scheme the page should show: `system` defers to the device setting. */
export const resolveTheme = (
  preference: ThemePreference,
  systemPrefersDark: boolean
): "light" | "dark" => {
  if (preference === "light" || preference === "dark") return preference;
  return systemPrefersDark ? "dark" : "light";
};

/**
 * Runs in <head> before first paint, so the page never flashes the wrong scheme. It must stay
 * self-contained: it cannot import anything, and it reads the same key and rules as above.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var p=localStorage.getItem("${THEME_STORAGE_KEY}");if(p!=="light"&&p!=="dark"&&p!=="system"){p="system";}var d=window.matchMedia("(prefers-color-scheme: dark)").matches;var t=p==="system"?(d?"dark":"light"):p;document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;
