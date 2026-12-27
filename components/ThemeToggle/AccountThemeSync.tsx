"use client";

import { useEffect, useRef } from "react";
import { useColorScheme } from "uireload";
import { useAuth } from "@/contexts/authContext";
import { COLOUR_SCHEME_STORAGE_KEY } from "./theme";

/**
 * Applies the colour scheme saved on a signed-in user's account, once it loads, so the choice
 * follows them to each device on refresh. Renders nothing.
 */
const AccountThemeSync = () => {
  const { user, isSignedIn } = useAuth();
  const { setPreference } = useColorScheme({ storageKey: COLOUR_SCHEME_STORAGE_KEY });
  const applied = useRef<string | null>(null);
  const saved = isSignedIn ? user?.themePreference ?? null : null;

  useEffect(() => {
    if (!saved || saved === applied.current) return;
    applied.current = saved;
    setPreference(saved);
  }, [saved, setPreference]);

  return null;
};

export default AccountThemeSync;
