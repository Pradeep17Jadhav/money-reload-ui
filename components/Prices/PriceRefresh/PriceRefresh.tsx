"use client";

import { useState } from "react";
import { ActionButton } from "@/components/Elements";
import { ErrorBanner } from "@/components/Workspace";
import RefreshIcon from "uireload/icons/Refresh";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatTimestamp } from "@/helpers/dates";
import { usePriceRefreshWindow } from "@/hooks/Finance/usePriceRefreshWindow";
import type { PriceStatus } from "@/types/PriceTypes";

import styles from "./PriceRefresh.module.css";

type Props = {
  /** The server's status of the prices on the page. Nothing shows until it arrives. */
  status: PriceStatus | null | undefined;
  /** Asks the server for fresh prices and reloads the page's data. */
  onRefresh: () => Promise<unknown>;
  testId?: string;
};

/**
 * The refresh control for market prices. It shows the button only while the server allows a
 * refresh, and says when the next one is allowed otherwise. The last fetch time is shown by the
 * page's own "as of" line.
 */
const PriceRefresh = ({ status, onRefresh, testId = "price-refresh" }: Props) => {
  const open = usePriceRefreshWindow(status);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!status) return null;

  const refresh = async () => {
    setRefreshing(true);
    setError(null);
    try {
      await onRefresh();
    } catch (thrown) {
      setError(getAuthErrorCopy(thrown).banner);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className={styles.bar} data-testid={testId}>
      {open ? (
        <ActionButton
          size="sm"
          variant="outline"
          onClick={refresh}
          disabled={refreshing}
          startIcon={<RefreshIcon />}
        >
          <span>{refreshing ? "Refreshing…" : "Refresh prices"}</span>
        </ActionButton>
      ) : status.refresh.nextAllowedAt ? (
        <p className={styles.note} data-testid={`${testId}-next`}>
          Prices can be refreshed from {formatTimestamp(status.refresh.nextAllowedAt)}
        </p>
      ) : null}
      {error ? <ErrorBanner>{error}</ErrorBanner> : null}
    </div>
  );
};

export default PriceRefresh;
