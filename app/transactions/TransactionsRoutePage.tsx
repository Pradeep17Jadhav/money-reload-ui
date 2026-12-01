"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/authContext";
import AppShell from "@/components/Navigation/AppShell/AppShell";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import EmptyState from "@/components/Common/EmptyState/EmptyState";
import { listTransactions, getTransactionsSummary } from "@/services/finance/transactions";
import type { Transaction } from "@/types/FinanceTypes";
import { getCached, setCached } from "@/helpers/localCache";
import { formatPaise } from "@/helpers/money";

const TransactionsPage = () => {
  const { authorisedRequest } = useAuth();
  const [tab, setTab] = useState<"all" | "expense" | "income">("all");
  const [items, setItems] = useState<Transaction[]>(() => getCached<Transaction[]>("transactions") ?? []);
  const [loading, setLoading] = useState(() => getCached<Transaction[]>("transactions") === null);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<{ totalIncome: number; totalExpense: number; net: number } | null>(null);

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
      setSummary({ totalIncome: s.totalIncome, totalExpense: s.totalExpense, net: s.net });
    } catch (e) { setError(e instanceof Error ? e.message : "Failed to load"); }
    finally { setLoading(false); }
  }, [authorisedRequest, tab]);

  useEffect(() => { load(); }, [load]);

  return (
    <AppShell>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Transactions</h1>
      </div>
      {summary && (
        <div style={{ display: "flex", gap: 16, marginBottom: 16, flexWrap: "wrap" }}>
          <div style={{ padding: 12, borderRadius: 8, background: "var(--background-secondary)", border: "1px solid var(--border-color)" }}>
            <div style={{ fontSize: "0.75rem", color: "var(--foreground-secondary)" }}>Income</div>
            <div style={{ fontWeight: 700, color: "var(--profit)" }}>{formatPaise(summary.totalIncome)}</div>
          </div>
          <div style={{ padding: 12, borderRadius: 8, background: "var(--background-secondary)", border: "1px solid var(--border-color)" }}>
            <div style={{ fontSize: "0.75rem", color: "var(--foreground-secondary)" }}>Expense</div>
            <div style={{ fontWeight: 700, color: "var(--loss)" }}>{formatPaise(summary.totalExpense)}</div>
          </div>
          <div style={{ padding: 12, borderRadius: 8, background: "var(--background-secondary)", border: "1px solid var(--border-color)" }}>
            <div style={{ fontSize: "0.75rem", color: "var(--foreground-secondary)" }}>Net</div>
            <div style={{ fontWeight: 700 }}>{formatPaise(summary.net)}</div>
          </div>
        </div>
      )}
      <SegmentedTabs
        options={[
          { value: "all", label: "All" },
          { value: "expense", label: "Expenses" },
          { value: "income", label: "Income" },
        ]}
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
      />
      <div style={{ marginTop: 16 }}>
        {error && <p style={{ color: "var(--loss)" }}>{error}</p>}
        {loading ? <p>Loading…</p> : items.length === 0 ? (
          <EmptyState title="No transactions" description="Nothing recorded yet." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {items.map((t) => (
              <div key={t.id} style={{ padding: 12, borderRadius: 8, background: "var(--background-secondary)", border: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{t.title ?? t.source ?? "Transaction"}</div>
                  <div style={{ fontSize: "0.8rem", color: "var(--foreground-secondary)" }}>{t.date} · {t.type}</div>
                </div>
                <div style={{ fontWeight: 700, color: t.type === "income" ? "var(--profit)" : "var(--loss)" }}>
                  {formatPaise(t.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
};

const TransactionsRoutePage = () => (<RequireAuth><TransactionsPage /></RequireAuth>);
export default TransactionsRoutePage;
