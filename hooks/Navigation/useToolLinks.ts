"use client";

import { useMemo } from "react";
import { useCurrency } from "@/contexts/currency";
import { getToolLinks } from "@/constants/tools";
import type { ToolLink } from "@/constants/tools";

/** The calculators on offer for the visitor's currency. One source for every menu. */
export const useToolLinks = (): ToolLink[] => {
  const { currency, isINR } = useCurrency();

  return useMemo(
    () =>
      getToolLinks({
        currency,
        isINR,
        isDevelopment: process.env.NODE_ENV === "development",
      }),
    [currency, isINR],
  );
};
