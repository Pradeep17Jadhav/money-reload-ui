"use client";

import { useCallback, useMemo } from "react";
import { useStoredState } from "uireload";
import type { InvestmentKind } from "./useInvestmentOverview";

/** localStorage key for the kinds that are left out on `/investments`. */
export const HIDDEN_KINDS_KEY = "moneyreload.investments.hidden";

const NONE: string[] = [];

/**
 * The kinds that count on the investments page, remembered in this browser. What is left out is
 * stored and not what is shown, so that a kind added later counts from the start.
 */
export const useChosenKinds = (kinds: InvestmentKind[]) => {
  const [stored, setStored] = useStoredState<string[]>(HIDDEN_KINDS_KEY, NONE);
  const hidden = Array.isArray(stored) ? stored : NONE;

  const chosen = useMemo(() => kinds.filter(({ id }) => !hidden.includes(id)), [hidden, kinds]);

  const choose = useCallback(
    (ids: string[]) => {
      const known = new Set(kinds.map(({ id }) => id));
      setStored([
        // A kind with nothing in it today stays left out.
        ...hidden.filter((id) => !known.has(id)),
        ...kinds.flatMap(({ id }) => (ids.includes(id) ? [] : [id])),
      ]);
    },
    [hidden, kinds, setStored],
  );

  return { chosen, choose, isHidden: (id: string) => hidden.includes(id) };
};
