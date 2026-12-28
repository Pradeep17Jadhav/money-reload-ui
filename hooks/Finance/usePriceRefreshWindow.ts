"use client";

import { useEffect, useState } from "react";
import type { PriceStatus } from "@/types/PriceTypes";

/** The longest a browser timer may wait; a longer wait is split into several. */
const MAX_TIMER_MS = 2_147_483_647;

/**
 * Whether the refresh button may show now.
 *
 * The server says when a refresh becomes allowed (`nextAllowedAt`). This hook waits until then
 * with one timer, then reports it open: the button appears on its own, without a reload and
 * without polling. The server still decides when the refresh runs, so a clock that is a little
 * off costs at most one refused click.
 */
export const usePriceRefreshWindow = (status: PriceStatus | null | undefined) => {
  const target =
    status && !status.refresh.allowed && status.refresh.nextAllowedAt
      ? Date.parse(status.refresh.nextAllowedAt)
      : null;
  const [openedAt, setOpenedAt] = useState<number | null>(null);

  useEffect(() => {
    if (target === null || Number.isNaN(target)) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const check = () => {
      const remaining = target - Date.now();
      if (remaining <= 0) {
        setOpenedAt(target);
        return;
      }
      timer = setTimeout(check, Math.min(remaining, MAX_TIMER_MS));
    };
    check();

    return () => clearTimeout(timer);
  }, [target]);

  if (!status) return false;
  if (status.refresh.allowed) return true;
  return target !== null && openedAt === target;
};
