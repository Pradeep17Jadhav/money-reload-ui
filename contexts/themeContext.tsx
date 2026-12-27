"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { useAuth } from "@/contexts/authContext";
import type { AuthUser, ThemePreference } from "@/types/AuthTypes";
import {
  THEME_STORAGE_KEY,
  isThemePreference,
  resolveTheme,
} from "@/helpers/theme";

type ThemeContextValue = {
  /** What the user chose: `system`, `light` or `dark`. */
  preference: ThemePreference;
  /** What is on screen right now. */
  resolved: "light" | "dark";
  /** Saves the choice on this device, and on the account when someone is signed in. */
  setPreference: (next: ThemePreference) => Promise<void>;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const readStoredPreference = (): ThemePreference => {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(stored) ? stored : "system";
  } catch {
    return "system";
  }
};

const writeStoredPreference = (value: ThemePreference) => {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, value);
  } catch {
    // Private mode or a full store: the choice still applies for this visit.
  }
};

const prefersDark = (): boolean =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-color-scheme: dark)").matches;

const applyToDocument = (resolved: "light" | "dark") => {
  document.documentElement.setAttribute("data-theme", resolved);
};

/**
 * Owns the colour scheme. Guests keep their choice in this browser. A signed-in user's saved
 * choice wins once the account loads, so it follows them to every device on the next refresh.
 */
export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const { user, isSignedIn, authorisedRequest } = useAuth();
  // Read the saved choice up front: the inline script in the layout has already applied it.
  const [preference, setPreferenceState] = useState<ThemePreference>(() =>
    typeof window === "undefined" ? "system" : readStoredPreference()
  );
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window === "undefined" ? false : prefersDark()
  );

  // Follow the device while the choice is `system`.
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (event: MediaQueryListEvent) =>
      setSystemPrefersDark(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const resolved = resolveTheme(preference, systemPrefersDark);

  useEffect(() => {
    applyToDocument(resolved);
  }, [resolved]);

  // Adopt the account's saved choice whenever the signed-in user loads or changes. Done while
  // rendering (React's derived-state pattern), so it does not need an effect to set state.
  const savedOnAccount = isSignedIn ? user?.themePreference : undefined;
  const [adoptedFromAccount, setAdoptedFromAccount] = useState<
    ThemePreference | undefined
  >(undefined);
  if (savedOnAccount && savedOnAccount !== adoptedFromAccount) {
    setAdoptedFromAccount(savedOnAccount);
    setPreferenceState(savedOnAccount);
  }
  useEffect(() => {
    if (savedOnAccount) writeStoredPreference(savedOnAccount);
  }, [savedOnAccount]);

  const setPreference = useCallback(
    async (next: ThemePreference) => {
      setPreferenceState(next);
      writeStoredPreference(next);

      if (!isSignedIn) return;
      try {
        await authorisedRequest<{ user: AuthUser }>("/auth/me", {
          method: "PATCH",
          body: { themePreference: next },
        });
      } catch {
        // The choice still applies on this device. It will be saved next time the user changes it.
      }
    },
    [authorisedRequest, isSignedIn]
  );

  const value = useMemo(
    () => ({ preference, resolved, setPreference }),
    [preference, resolved, setPreference]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

/**
 * Outside a provider (an isolated component test) the page keeps its light default and the
 * choice is not saved. The app itself always mounts the provider in the root layout.
 */
const FALLBACK_THEME: ThemeContextValue = {
  preference: "system",
  resolved: "light",
  setPreference: async () => {},
};

export const useTheme = (): ThemeContextValue =>
  useContext(ThemeContext) ?? FALLBACK_THEME;
