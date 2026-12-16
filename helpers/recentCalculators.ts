/**
 * The calculators a visitor opened most recently, newest first, kept in localStorage so
 * the calculators menu can offer them again. Paths only: nothing personal is stored.
 */
export const RECENT_CALCULATORS_KEY = "moneyreload.recentCalculators";
export const MAX_RECENT_CALCULATORS = 4;

export const readRecentCalculators = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(
      window.localStorage.getItem(RECENT_CALCULATORS_KEY) ?? "[]",
    );
    return Array.isArray(parsed)
      ? parsed
          .filter((item): item is string => typeof item === "string")
          .slice(0, MAX_RECENT_CALCULATORS)
      : [];
  } catch {
    return [];
  }
};

export const rememberCalculator = (path: string): string[] => {
  const next = [
    path,
    ...readRecentCalculators().filter((item) => item !== path),
  ].slice(0, MAX_RECENT_CALCULATORS);
  try {
    window.localStorage.setItem(RECENT_CALCULATORS_KEY, JSON.stringify(next));
  } catch {
    // Storage can be full or blocked; the menu simply shows no recents.
  }
  return next;
};
