"use client";

import { useCallback, useEffect, useRef } from "react";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import type { AuthedRequest } from "@/services/finance/records";

const NONE: never[] = [];

/** {@link useCachedRequest} for a list, where `fetcher` may be written inline. */
export const useCachedList = <T,>(
  cacheKey: string,
  fetcher: (request: AuthedRequest) => Promise<{ items?: T[] } | T[]>,
) => {
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const load = useCallback(async (request: AuthedRequest) => {
    const result = await fetcherRef.current(request);
    return Array.isArray(result) ? result : (result.items ?? []);
  }, []);

  const { data, isLoading, error, refetch, setData, setError } =
    useCachedRequest<T[]>(cacheKey, load);

  return {
    items: data ?? (NONE as T[]),
    loading: isLoading,
    error,
    reload: refetch,
    setItems: setData,
    setError,
  };
};
