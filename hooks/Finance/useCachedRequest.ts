"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { getCached, getCacheOwner, setCached } from "@/helpers/localCache";
import type { AuthedRequest } from "@/services/finance/records";

type State<TData> = {
  key: string | null;
  data: TData | null;
  error: string | null;
  isFetching: boolean;
};

const initialState = <TData,>(key: string | null): State<TData> => ({
  key,
  data: key === null ? null : getCached<TData>(key),
  error: null,
  isFetching: key !== null,
});

/**
 * One authenticated read that remembers its last answer.
 *
 * What was loaded before under `key` is shown at once, and replaced when the fresh answer
 * arrives. `isLoading` is therefore true only when there is nothing to show yet, and a refresh
 * that fails keeps the data on screen and reports the error next to it.
 *
 * `key` must name everything the answer depends on, such as the record id or the month. `null`
 * means there is nothing to ask for. `load` must be a stable reference.
 */
export const useCachedRequest = <TData,>(
  key: string | null,
  load: (request: AuthedRequest) => Promise<TData>,
  reloadToken = 0,
) => {
  const { authorisedRequest } = useAuth();
  const [storedState, setState] = useState(() => initialState<TData>(key));
  const [localToken, setLocalToken] = useState(0);

  // Another key is another question: never show the previous one's answer under it.
  let state = storedState;
  if (state.key !== key) {
    state = initialState<TData>(key);
    setState(state);
  }

  useEffect(() => {
    if (key === null) return;

    let cancelled = false;
    const owner = getCacheOwner();
    const update = (patch: Partial<State<TData>>) => {
      if (cancelled) return;
      setState((current) =>
        current.key === key ? { ...current, ...patch } : current,
      );
    };

    const run = async () => {
      update({ isFetching: true });
      try {
        const data = await load(authorisedRequest);
        if (cancelled) return;
        setCached(key, data, owner);
        update({ data, error: null, isFetching: false });
      } catch (thrown) {
        update({ error: getAuthErrorCopy(thrown).banner, isFetching: false });
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [authorisedRequest, key, load, localToken, reloadToken]);

  /** Shows a change right away, for a mutation that already knows the result. */
  const setData = useCallback(
    (data: TData) => {
      if (key === null) return;
      setCached(key, data);
      setState((current) =>
        current.key === key ? { ...current, data } : current,
      );
    },
    [key],
  );

  const setError = useCallback((error: string | null) => {
    setState((current) => ({ ...current, error }));
  }, []);

  const refetch = useCallback(() => {
    setLocalToken((token) => token + 1);
  }, []);

  return {
    data: state.data,
    error: state.error,
    isLoading: state.data === null && state.isFetching,
    isFetching: state.isFetching,
    refetch,
    setData,
    setError,
  };
};
