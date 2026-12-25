"use client";

import { useMemo, useState } from "react";
import classnames from "classnames";
import ArrowDownLeftIcon from "uireload/icons/ArrowDownLeft";
import ArrowUpRightIcon from "uireload/icons/ArrowUpRight";
import SwapHorizIcon from "uireload/icons/SwapHoriz";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import type { AuthedRequest } from "@/services/finance/records";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";
import SummaryTiles from "@/components/Records/SummaryTiles/SummaryTiles";
import { formatDateOnly } from "@/helpers/dates";

import styles from "./TransactionsRoutePage.module.css";
import {
  listTransactions,
  getTransactionsSummary,
} from "@/services/finance/transactions";
import type { Transaction, TransactionsSummary } from "@/types/FinanceTypes";
import { formatPaise } from "@/helpers/money";

const loadTotals = async (request: AuthedRequest) =>
  (await getTransactionsSummary(request, {})).totals;

const TransactionsPage = () => {
  const [tab, setTab] = useState<"all" | "expense" | "income">("all");
  const { items, loading, error } = useCachedList<Transaction>(
    `transactions::${tab}`,
    (request) =>
      listTransactions(request, { type: tab === "all" ? undefined : tab }),
  );
  const { data: summary } = useCachedRequest<TransactionsSummary["totals"]>(
    "transactions.totals",
    loadTotals,
  );

  /** Transactions grouped by day, newest day first, keeping the API's order within a day. */
  const days = useMemo(() => {
    const groups = new Map<string, Transaction[]>();
    for (const t of items) {
      const key = t.date ?? "";
      groups.set(key, [...(groups.get(key) ?? []), t]);
    }
    return [...groups.entries()].sort(([a], [b]) => b.localeCompare(a));
  }, [items]);

  const tiles = summary
    ? [
        { label: "Income", value: formatPaise(summary.incomeAmount) },
        { label: "Expenses", value: formatPaise(summary.expenseAmount) },
        {
          label: "Net",
          value: formatPaise(summary.netAmount),
          subValue:
            summary.netAmount >= 0 ? "more in than out" : "more out than in",
        },
      ]
    : [];

  return (
    <WorkspacePage
      title="Transactions"
      subtitle="Every income and expense, newest first."
    >
      <SummaryTiles tiles={tiles} isLoading={false} error={null} />
      <SegmentedTabs
        options={[
          { value: "all", label: "All" },
          { value: "expense", label: "Expenses" },
          { value: "income", label: "Income" },
        ]}
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
        ariaLabel="Transaction type"
      />
      <div className={styles.body}>
        {error && <ErrorBanner>{error}</ErrorBanner>}
        {loading ? (
          <LoadingState label="Loading transactions" />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<SwapHorizIcon size="1.5rem" />}
            title="No transactions"
            message="Nothing recorded yet."
          />
        ) : (
          <div className={styles.days}>
            {days.map(([date, dayItems]) => (
              <section
                key={date}
                className={styles.day}
                aria-label={date ? formatDateOnly(date) : "Undated"}
              >
                <h2 className={styles.dayTitle}>
                  {date ? formatDateOnly(date) : "Undated"}
                </h2>
                <ul className={styles.list}>
                  {dayItems.map((t) => {
                    const isIncome = t.type === "income";
                    return (
                      <li key={t.id} className={styles.row}>
                        <span
                          className={classnames(
                            styles.icon,
                            isIncome ? styles.iconIn : styles.iconOut,
                          )}
                          aria-hidden="true"
                        >
                          {isIncome ? (
                            <ArrowDownLeftIcon size="1.25rem" />
                          ) : (
                            <ArrowUpRightIcon size="1.25rem" />
                          )}
                        </span>
                        <span className={styles.text}>
                          <span className={styles.title}>
                            {t.title ?? t.source ?? "Transaction"}
                          </span>
                          <span className={styles.meta}>
                            {isIncome ? "Income" : "Expense"}
                          </span>
                        </span>
                        <span
                          className={classnames(
                            styles.amount,
                            isIncome ? styles.amountIn : styles.amountOut,
                          )}
                        >
                          {isIncome ? "+" : "−"}
                          {formatPaise(t.amount)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </WorkspacePage>
  );
};

const TransactionsRoutePage = () => (
  <RequireAuth>
    <TransactionsPage />
  </RequireAuth>
);
export default TransactionsRoutePage;
