"use client";

import { useInterval } from "uireload";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import type { AuthedRequest } from "@/services/finance/records";
import { getMarketIndices, getStockPortfolio } from "@/services/finance/stocks";
import type { MarketIndex } from "@/types/StockTypes";

/** How often an open stocks page asks for fresh prices. The server caches for about as long. */
export const STOCK_REFRESH_MS = 60_000;

const NO_INDICES: MarketIndex[] = [];

const loadPortfolio = async (request: AuthedRequest) => {
  const [portfolio, indices] = await Promise.all([
    getStockPortfolio(request),
    getMarketIndices(request).catch(() => ({ items: NO_INDICES })),
  ]);

  return { portfolio, indices: indices.items };
};

/**
 * The signed-in user's holdings, valued at live prices, plus the index levels.
 *
 * Refreshes itself every {@link STOCK_REFRESH_MS} while the tab is visible, so the page
 * behaves like a live ticker without the user reloading. A failed background refresh keeps
 * the figures already on screen and only reports the error.
 */
export const useStockPortfolio = ({ live = true }: { live?: boolean } = {}) => {
  const { data, isLoading, isFetching, error, refetch } = useCachedRequest(
    "stocks.portfolio",
    loadPortfolio,
  );

  useInterval(
    () => {
      if (document.visibilityState === "visible") refetch();
    },
    live ? STOCK_REFRESH_MS : null,
  );

  return {
    portfolio: data?.portfolio ?? null,
    indices: data?.indices ?? NO_INDICES,
    isLoading,
    isRefreshing: isFetching,
    error,
    refetch,
  };
};
