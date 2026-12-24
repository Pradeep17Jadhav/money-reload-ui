"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useInterval } from "uireload";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { getMarketIndices, getStockPortfolio } from "@/services/finance/stocks";
import type { MarketIndex, StockPortfolio } from "@/types/StockTypes";

/** How often an open stocks page asks for fresh prices. The server caches for about as long. */
export const STOCK_REFRESH_MS = 60_000;

/**
 * The signed-in user's holdings, valued at live prices, plus the index levels.
 *
 * Refreshes itself every {@link STOCK_REFRESH_MS} while the tab is visible, so the page
 * behaves like a live ticker without the user reloading. A failed background refresh keeps
 * the figures already on screen and only reports the error.
 */
export const useStockPortfolio = ({ live = true }: { live?: boolean } = {}) => {
  const { authorisedRequest } = useAuth();
  const [portfolio, setPortfolio] = useState<StockPortfolio | null>(null);
  const [indices, setIndices] = useState<MarketIndex[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef(authorisedRequest);
  requestRef.current = authorisedRequest;

  const load = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [next, marketIndices] = await Promise.all([
        getStockPortfolio(requestRef.current),
        getMarketIndices(requestRef.current).catch(() => ({ items: [] })),
      ]);
      setPortfolio(next);
      setIndices(marketIndices.items);
      setError(null);
    } catch (thrown) {
      setError(getAuthErrorCopy(thrown).banner);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [live, load]);

  useInterval(
    () => {
      if (document.visibilityState === "visible") void load();
    },
    live ? STOCK_REFRESH_MS : null,
  );

  return { portfolio, indices, isLoading, isRefreshing, error, refetch: load };
};
