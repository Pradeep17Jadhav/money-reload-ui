"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import classnames from "classnames";
import SouthWestRoundedIcon from "@mui/icons-material/SouthWestRounded";
import NorthEastRoundedIcon from "@mui/icons-material/NorthEastRounded";
import SwapHorizOutlinedIcon from "@mui/icons-material/SwapHorizOutlined";
import { useAuth } from "@/contexts/authContext";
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
import type { Transaction } from "@/types/FinanceTypes";
import { getCached, setCached } from "@/helpers/localCache";
import { formatPaise } from "@/helpers/money";

const TransactionsPage = () => {
  const { authorisedRequest } = useAuth();
  const [tab, setTab] = useState<"all" | "expense" | "income">("all");
  const [items, setItems] = useState<Transaction[]>(
    () => getCached<Transaction[]>("transactions") ?? [],
  );
  const [loading, setLoading] = useState(
    () => getCached<Transaction[]>("transactions") === null,
  );
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<{
    totalIncome: number;
    totalExpense: number;
    net: number;
  } | null>(null);

  const load = useCallback(async () => {
    const cached = getCached<Transaction[]>("transactions");
    if (cached) {
      setItems(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const type = tab === "all" ? undefined : tab;
      const res = await listTransactions(authorisedRequest, { type });
      const list = (res as { items?: Transaction[] }).items ?? [];
      setItems(list);
      setCached("transactions", list);
      const s = await getTransactionsSummary(authorisedRequest, {});
      setSummary({
        totalIncome: s.totalIncome,
        totalExpense: s.totalExpense,
        net: s.net,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [authorisedRequest, tab]);

  useEffect(() => {
    load();
  }, [load]);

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
        { label: "Income", value: formatPaise(summary.totalIncome) },
        { label: "Expenses", value: formatPaise(summary.totalExpense) },
        {
          label: "Net",
          value: formatPaise(summary.net),
          subValue: summary.net >= 0 ? "more in than out" : "more out than in",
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
            icon={<SwapHorizOutlinedIcon />}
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
                            <SouthWestRoundedIcon fontSize="small" />
                          ) : (
                            <NorthEastRoundedIcon fontSize="small" />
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
