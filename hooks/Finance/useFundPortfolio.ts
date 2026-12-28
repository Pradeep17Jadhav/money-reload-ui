"use client";

import { useCallback } from "react";
import { useAuth } from "@/contexts/authContext";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import {
  getFundPortfolio,
  refreshFundPrices,
} from "@/services/finance/mutualFunds";
import { withPriceStatus } from "@/helpers/priceStatus";
import type { FundPortfolio } from "@/types/MutualFundTypes";

/**
 * The signed-in user's mutual funds at their last stored NAV. Nothing polls; `refreshPrices`
 * asks the server for the latest NAVs where its rules allow, then reloads.
 */
export const useFundPortfolio = () => {
  const { authorisedRequest } = useAuth();
  const { data, isLoading, error, refetch } = useCachedRequest<FundPortfolio>(
    "funds.portfolio.v2",
    getFundPortfolio,
  );

  const refreshPrices = useCallback(async () => {
    await refreshFundPrices(authorisedRequest);
    refetch();
  }, [authorisedRequest, refetch]);

  return {
    portfolio: data ? withPriceStatus(data) : null,
    isLoading,
    error,
    refetch,
    refreshPrices,
  };
};
