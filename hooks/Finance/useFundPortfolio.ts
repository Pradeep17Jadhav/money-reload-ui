"use client";

import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { getFundPortfolio } from "@/services/finance/mutualFunds";
import type { FundPortfolio } from "@/types/MutualFundTypes";

/**
 * The signed-in user's mutual funds at the latest NAV. NAVs change once a business day, so
 * unlike stocks this does not poll; `refetch` reloads after a change.
 */
export const useFundPortfolio = () => {
  const { data, isLoading, error, refetch } = useCachedRequest<FundPortfolio>(
    "funds.portfolio",
    getFundPortfolio,
  );

  return { portfolio: data, isLoading, error, refetch };
};
