/**
 * A tiny stale-while-revalidate cache backed by `localStorage`.
 *
 * Used so that switching between routes shows the last-known data immediately
 * while a fresh request runs in the background. SSR-safe: every access is
 * guarded for the browser.
 */

const PREFIX = "moneyreload.cache.";

const isBrowser = (): boolean => typeof window !== "undefined" && typeof localStorage !== "undefined";

export const getCached = <T,>(key: string): T | null => {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return null;
    const parsed = JSON.parse(raw) as { value: T; expiresAt: number };
    if (typeof parsed.expiresAt !== "number" || parsed.expiresAt < Date.now()) {
      localStorage.removeItem(PREFIX + key);
      return null;
    }
    return parsed.value;
  } catch {
    return null;
  }
};

export const setCached = <T,>(key: string, value: T, ttlMs: number = 5 * 60 * 1000): void => {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify({ value, expiresAt: Date.now() + ttlMs }));
  } catch {
    // Quota or serialization failure: caching is best-effort.
  }
};
