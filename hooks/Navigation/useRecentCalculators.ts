"use client";

import { useEffect, useState } from "react";
import { findCalculator } from "@/constants/calculatorCatalog";

/** Where the last few calculators a visitor opened are remembered, on this device only. */
export const RECENT_CALCULATORS_KEY = "moneyreload.recentCalculators";
export const MAX_RECENT_CALCULATORS = 4;
const CHANGE_EVENT = "moneyreload:recent-calculators";

const read = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(RECENT_CALCULATORS_KEY) ?? "[]",
    );
    return Array.isArray(parsed)
      ? parsed.filter((path): path is string => typeof path === "string")
      : [];
  } catch {
    return [];
  }
};

/** Puts a calculator at the front of the recent list. Ignores anything not in the catalog. */
export const recordRecentCalculator = (path: string | null | undefined) => {
  if (typeof window === "undefined" || !findCalculator(path)) return;
  const next = [path as string, ...read().filter((item) => item !== path)].slice(
    0,
    MAX_RECENT_CALCULATORS,
  );
  try {
    window.localStorage.setItem(RECENT_CALCULATORS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Storage full or blocked: recents are a convenience, so fail quietly.
  }
};

/** The recently opened calculators' paths, newest first; updates across tabs. */
export const useRecentCalculators = (): string[] => {
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setRecent(read());
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return recent;
};
