import type { AuthTokens, AuthUser } from "@/types/AuthTypes";

export const AUTH_STORAGE_KEY = "moneyreload.auth";

const STORAGE_KEY = AUTH_STORAGE_KEY;

export type StoredSession = AuthTokens & {
  /** Epoch milliseconds at which the access token stops being accepted. */
  expiresAt: number;
  /** Whose session it is, so that the next visit can open before the server has confirmed it. */
  user?: AuthUser;
};

/**
 * Tokens are a client-side concern held in browser storage: the API is
 * Bearer-only and sets no cookies. Every access is guarded so the module is
 * safe to import from a server component.
 */
const isBrowser = (): boolean => typeof window !== "undefined";

export const getStoredSession = (): StoredSession | null => {
  if (!isBrowser()) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof (parsed as StoredSession).accessToken !== "string" ||
      typeof (parsed as StoredSession).refreshToken !== "string"
    ) {
      return null;
    }

    return parsed as StoredSession;
  } catch {
    return null;
  }
};

export const saveStoredSession = (session: StoredSession): void => {
  if (!isBrowser()) {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Storage can be unavailable (private mode, quota). An in-memory session
    // still works for this tab, so this is deliberately non-fatal.
  }
};

/** The user kept with the stored tokens. Null for a session saved before they were kept. */
export const getStoredUser = (): AuthUser | null => {
  const user = getStoredSession()?.user;
  return typeof user?.id === "string" && typeof user.firstName === "string" ? user : null;
};

/**
 * Keeps `user` with the session they were read with. Dropped when the tokens have changed since:
 * another tab may have signed in as someone else.
 */
export const rememberUser = (user: AuthUser, accessToken: string): void => {
  const stored = getStoredSession();
  if (stored?.accessToken !== accessToken) {
    return;
  }
  // Every write wakes the other tabs, so only a real change is written.
  if (JSON.stringify(stored.user) !== JSON.stringify(user)) {
    saveStoredSession({ ...stored, user });
  }
};

export const clearStoredSession = (): void => {
  if (!isBrowser()) {
    return;
  }

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // See saveStoredSession.
  }
};