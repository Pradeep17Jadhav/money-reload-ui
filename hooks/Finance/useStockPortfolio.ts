"use client";

import { useCallback } from "react";
import { useAuth } from "@/contexts/authContext";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { withPriceStatus } from "@/helpers/priceStatus";
import type { AuthedRequest } from "@/services/finance/records";
import {
  getMarketIndices,
  getStockPortfolio,
  refreshStockPrices,
} from "@/services/finance/stocks";
import type { MarketIndex } from "@/types/StockTypes";

const NO_INDICES: MarketIndex[] = [];

const loadPortfolio = async (request: AuthedRequest) => {
  const [portfolio, indices] = await Promise.all([
    getStockPortfolio(request),
    getMarketIndices(request).catch(() => ({ items: NO_INDICES })),
  ]);

  return { portfolio, indices: indices.items };
};

/**
 * The signed-in user's holdings at their last stored prices, plus the index levels.
 *
 * Nothing polls. A page load reads what the server has stored, and `refreshPrices` asks for
 * fresh prices; the server decides whether that is allowed (`portfolio.summary.prices`), and
 * the page then reloads what it shows.
 */
export const useStockPortfolio = () => {
  const { authorisedRequest } = useAuth();
  const { data, isLoading, isFetching, error, refetch } = useCachedRequest(
    "stocks.portfolio.v2",
    loadPortfolio,
  );

  const refreshPrices = useCallback(async () => {
    await refreshStockPrices(authorisedRequest);
    refetch();
  }, [authorisedRequest, refetch]);

  return {
    portfolio: data?.portfolio ? withPriceStatus(data.portfolio) : null,
    indices: data?.indices ?? NO_INDICES,
    isLoading,
    isRefreshing: isFetching,
    error,
    refetch,
    refreshPrices,
  };
};
