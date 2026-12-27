/**
 * What the account pages last loaded, so that coming back to a page shows it at once while a
 * fresh request runs in the background.
 *
 * Kept in memory for as long as the tab is open, and in `localStorage` for a day so that a
 * reload or a new window is quick too. Everything belongs to one signed-in user: nothing is kept without one, and
 * a sign-out or another user removes it.
 */

const PREFIX = "moneyreload.cache.";
const STORAGE_TTL_MS = 24 * 60 * 60 * 1000;

type StoredEntry = { owner: string; value: unknown; expiresAt: number };

const memory = new Map<string, unknown>();
let owner: string | null = null;

const isBrowser = (): boolean =>
  typeof window !== "undefined" && typeof localStorage !== "undefined";

const readStored = (storageKey: string): StoredEntry | null => {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw === null ? null : (JSON.parse(raw) as StoredEntry);
  } catch {
    return null;
  }
};

/** Drops every stored entry that is not `keep`'s, including any without an owner, and old ones. */
const clearStored = (keep: string | null): void => {
  if (!isBrowser()) return;
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .filter((key) => {
        const entry = readStored(key);
        return keep === null || entry?.owner !== keep || !(entry.expiresAt > Date.now());
      })
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // Storage can be unavailable; then there is nothing in it either.
  }
};

/** Says whose data is cached from now on. `null` when nobody is signed in. */
export const setCacheOwner = (next: string | null): void => {
  if (next !== null && next === owner) return;
  owner = next;
  memory.clear();
  clearStored(next);
};

export const getCacheOwner = (): string | null => owner;

export const getCached = <T,>(key: string): T | null => {
  if (owner === null) return null;
  if (memory.has(key)) return memory.get(key) as T;
  if (!isBrowser()) return null;

  const entry = readStored(PREFIX + key);
  if (entry?.owner !== owner) return null;
  if (!(entry.expiresAt > Date.now())) {
    localStorage.removeItem(PREFIX + key);
    return null;
  }

  memory.set(key, entry.value);
  return entry.value as T;
};

/**
 * `writer` is the user the value was loaded for. A response that arrives after a sign-out, or
 * after someone else signed in, is dropped.
 */
export const setCached = <T,>(
  key: string,
  value: T,
  writer: string | null = owner,
): void => {
  if (owner === null || writer !== owner) return;
  memory.set(key, value);
  if (!isBrowser()) return;
  try {
    const entry: StoredEntry = {
      owner,
      value,
      expiresAt: Date.now() + STORAGE_TTL_MS,
    };
    localStorage.setItem(PREFIX + key, JSON.stringify(entry));
  } catch {
    // Quota or serialization failure: the copy in memory still serves this tab.
  }
};

/** For a record deleted on its own page, so the list it returns to does not still show it. */
export const forgetCached = (key: string): void => {
  memory.delete(key);
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // Storage can be unavailable; then there is nothing in it either.
  }
};
