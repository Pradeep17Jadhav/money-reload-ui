"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { getFundPortfolio } from "@/services/finance/mutualFunds";
import type { FundPortfolio } from "@/types/MutualFundTypes";

/**
 * The signed-in user's mutual funds at the latest NAV. NAVs change once a business day, so
 * unlike stocks this does not poll; `refetch` reloads after a change.
 */
export const useFundPortfolio = () => {
  const { authorisedRequest } = useAuth();
  const [portfolio, setPortfolio] = useState<FundPortfolio | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef(authorisedRequest);
  requestRef.current = authorisedRequest;

  const load = useCallback(async () => {
    try {
      setPortfolio(await getFundPortfolio(requestRef.current));
      setError(null);
    } catch (thrown) {
      setError(getAuthErrorCopy(thrown).banner);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { portfolio, isLoading, error, refetch: load };
};
