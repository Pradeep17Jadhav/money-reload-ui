"use client";

import { ThemeSwitch } from "uireload";
import type { ColorSchemePreference } from "uireload";
import { useAuth } from "@/contexts/authContext";
import type { AuthUser } from "@/types/AuthTypes";
import { COLOUR_SCHEME_STORAGE_KEY } from "./theme";

type Props = {
  /** `segmented` shows every choice; `toggle` is one button that switches between light and dark. */
  appearance: "segmented" | "toggle";
  className?: string;
};

/**
 * The colour scheme control built on uireload's ThemeSwitch. It changes the page and remembers the
 * choice in this browser. A signed-in user's choice is also saved to the account.
 */
const ThemeToggle = ({ appearance, className }: Props) => {
  const { isSignedIn, authorisedRequest } = useAuth();

  const saveToAccount = async (preference: ColorSchemePreference) => {
    if (!isSignedIn) return;
    try {
      await authorisedRequest<{ user: AuthUser }>("/auth/me", {
        method: "PATCH",
        body: { themePreference: preference },
      });
    } catch {
      // The choice still applies on this device and is saved the next time it changes.
    }
  };

  return (
    <ThemeSwitch
      className={className}
      appearance={appearance}
      label="Colour scheme"
      storageKey={COLOUR_SCHEME_STORAGE_KEY}
      options={["system", "light", "dark"]}
      onValueChange={saveToAccount}
    />
  );
};

export default ThemeToggle;
