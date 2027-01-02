"use client";

import { useCallback, useState } from "react";
import { Chip } from "uireload";
import { ActionButton } from "@/components/Elements";
import { ErrorBanner, LoadingState } from "@/components/Workspace";
import { formatDateOnly } from "@/helpers/dates";
import { paymentLabel } from "@/helpers/paymentAccounts";
import { formatPaise } from "@/helpers/money";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { getRecurringHistory } from "@/services/finance/recurring";
import type { AuthedRequest } from "@/services/finance/records";

import styles from "./RecurringHistory.module.css";

/** How many are shown before "Show all". */
const SHORT_LIST = 5;

/**
 * The cycles of one item that were paid or skipped, the latest first. A paid cycle shows how it was
 * paid: the source, and the account or card. Paying is done on Tasks.
 */
const RecurringHistory = ({ itemId }: { itemId: string }) => {
  const load = useCallback(
    (request: AuthedRequest) => getRecurringHistory(request, itemId),
    [itemId],
  );
  const { data, error, isLoading } = useCachedRequest(`recurring.history::${itemId}`, load);
  const [isWhole, setIsWhole] = useState(false);
  const entries = data ?? [];

  return (
    <section className={styles.history} aria-label="History" data-testid="recurring-history">
      <h3 className={styles.title}>History</h3>
      {error && <ErrorBanner>{error}</ErrorBanner>}
      {isLoading ? (
        <LoadingState label="Loading history" />
      ) : entries.length === 0 ? (
        !error && (
          <p className={styles.empty}>Nothing yet. What you pay or skip on Tasks is listed here.</p>
        )
      ) : (
        <ul className={styles.list}>
          {(isWhole ? entries : entries.slice(0, SHORT_LIST)).map((entry) => (
            <li key={entry.dueDate} className={styles.entry} data-testid="recurring-history-entry">
              <span className={styles.copy}>
                <b>{formatDateOnly(entry.paidOn ?? entry.dueDate)}</b>
                <span>
                  {entry.status === "done"
                    ? `For ${formatDateOnly(entry.dueDate)}${entry.paymentSource ? ` · ${paymentLabel(entry.paymentSource, entry.upiApp)}` : ""}`
                    : `For ${formatDateOnly(entry.dueDate)}`}
                </span>
                {(entry.bankName ?? entry.cardTitle) && (
                  <span>{entry.bankName ?? entry.cardTitle}</span>
                )}
              </span>
              {entry.amount !== null && (
                <span className={styles.amount}>{formatPaise(entry.amount)}</span>
              )}
              <Chip size="sm" tone={entry.status === "done" ? "success" : "neutral"}>
                {entry.status === "done" ? "Paid" : "Skipped"}
              </Chip>
            </li>
          ))}
        </ul>
      )}
      {!isWhole && entries.length > SHORT_LIST && (
        <ActionButton variant="ghost" size="sm" onClick={() => setIsWhole(true)}>
          Show all {entries.length}
        </ActionButton>
      )}
    </section>
  );
};

export default RecurringHistory;
