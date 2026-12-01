"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/contexts/authContext";
import { getCached, setCached } from "@/helpers/localCache";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import type { AuthedRequest } from "@/services/finance/records";

export const useCachedList = <T,>(
  cacheKey: string,
  fetcher: (request: AuthedRequest) => Promise<{ items?: T[] } | T[]>
) => {
  const { authorisedRequest } = useAuth();
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const cachedInitial = getCached<T[]>(cacheKey);
  const [items, setItems] = useState<T[]>(cachedInitial ?? []);
  const [loading, setLoading] = useState(cachedInitial === null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const cached = getCached<T[]>(cacheKey);
    if (cached) {
      setItems(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const res = await fetcherRef.current(authorisedRequest);
      const list = Array.isArray(res) ? res : res.items ?? [];
      setItems(list);
      setCached(cacheKey, list);
    } catch (thrown) {
      setError(getAuthErrorCopy(thrown).banner);
      if (!cached) {
        setItems([]);
      }
    } finally {
      setLoading(false);
    }
  }, [authorisedRequest, cacheKey]);

  useEffect(() => {
    void load();
  }, [load]);

  return { items, loading, error, reload: load, setItems };
};
