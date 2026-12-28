import type { PriceStatus } from "@/types/PriceTypes";

/** What a page shows when the answer has no price status: no fetch time, no refresh button. */
export const NO_PRICE_STATUS: PriceStatus = {
  fetchedAt: null,
  refresh: { allowed: false, nextAllowedAt: null },
};

/**
 * A saved or old-shape answer may predate `summary.prices`. Fill it in here, once, so the pages
 * never read a missing field.
 */
export const withPriceStatus = <T extends { summary: object }>(
  portfolio: T,
): T & { summary: T["summary"] & { prices: PriceStatus } } => {
  const summary = portfolio.summary as { prices?: PriceStatus };
  if (summary.prices) {
    return portfolio as T & { summary: T["summary"] & { prices: PriceStatus } };
  }
  return {
    ...portfolio,
    summary: { ...portfolio.summary, prices: NO_PRICE_STATUS },
  };
};
