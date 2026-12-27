"use client";

import { useState } from "react";
import { RadioGroup } from "@/components/Elements";
import { useTheme } from "@/contexts/themeContext";
import { THEME_LABELS, THEME_PREFERENCES } from "@/helpers/theme";
import type { ThemePreference } from "@/types/AuthTypes";

/** Lets the user choose the device setting, light, or dark. Saved to the account when signed in. */
const AppearancePanel = () => {
  const { preference, setPreference } = useTheme();
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = async (value: string) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await setPreference(value as ThemePreference);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <RadioGroup
      label="Colour scheme"
      orientation="horizontal"
      columns={3}
      value={preference}
      onValueChange={handleChange}
      disabled={isSaving}
      options={THEME_PREFERENCES.map((value) => ({
        value,
        label: THEME_LABELS[value],
      }))}
    />
  );
};

export default AppearancePanel;
