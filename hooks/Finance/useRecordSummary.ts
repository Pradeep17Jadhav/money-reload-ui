"use client";

import { useCallback } from "react";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import type { AuthedRequest } from "@/services/finance/records";
import type { ListQuery } from "@/types/FinanceTypes";

/** A stable reference for callers that want unfiltered totals. */
export const NO_FILTERS: ListQuery = {};

/**
 * One summary state machine. The four `/summary` endpoints share the same
 * envelope and accept the same range and filters as their list, so a page's
 * totals always describe exactly the rows its table is showing.
 *
 * `query` must be a stable reference. An object literal created inline during
 * render would change identity on every pass and re-trigger the request.
 */
export const useRecordSummary = <TSummary,>(
  /** Names the summary in the cache. Pages that show the same summary share it. */
  cacheKey: string,
  fetcher: (request: AuthedRequest, query: ListQuery) => Promise<TSummary>,
  query: ListQuery = NO_FILTERS,
  /**
   * Shared with the collection so a create, edit or delete refreshes the rows
   * and their totals together. Without this the tiles would keep showing the
   * totals from before the change.
   */
  reloadToken: number = 0,
) => {
  const load = useCallback(
    (request: AuthedRequest) => fetcher(request, query),
    [fetcher, query],
  );
  const { data, isLoading, error, refetch } = useCachedRequest(
    `${cacheKey}::${JSON.stringify(query)}`,
    load,
    reloadToken,
  );

  return { summary: data, isLoading, error, refetch };
};
