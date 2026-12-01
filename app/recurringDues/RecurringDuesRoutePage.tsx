"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/authContext";
import AppShell from "@/components/Navigation/AppShell/AppShell";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import MonthYearPicker from "@/components/Common/MonthYearPicker/MonthYearPicker";
import EmptyState from "@/components/Common/EmptyState/EmptyState";
import RecurringItemCard from "@/components/Recurring/RecurringItemCard/RecurringItemCard";
import { listRecurringDues } from "@/services/finance/recurring";
import type { RecurringItem } from "@/types/FinanceTypes";
import { getCached, setCached } from "@/helpers/localCache";

const RecurringDuesPage = () => {
  const { authorisedRequest } = useAuth();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [tab, setTab] = useState<"upcoming" | "overdue" | "paid">("upcoming");
  const [items, setItems] = useState<RecurringItem[]>([]);
  const [cleared, setCleared] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const monthStr = useMemo(() => `${year}-${String(month).padStart(2, "0")}`, [year, month]);

  const load = useCallback(async () => {
    const key = `recurringDues::${monthStr}::${tab}`;
    const cached = getCached<{ items: RecurringItem[]; cleared: number }>(key);
    if (cached) {
      setItems(cached.items);
      setCleared(cached.cleared);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await listRecurringDues(authorisedRequest, { month: monthStr, status: tab });
      setItems(res.items ?? []);
      setCleared(res.cleared ?? 0);
      setCached(key, { items: res.items ?? [], cleared: res.cleared ?? 0 });
    } catch (e) { setError(e instanceof Error ? e.message : "Failed to load dues"); }
    finally { setLoading(false); }
  }, [authorisedRequest, monthStr, tab]);

  useEffect(() => { load(); }, [load]);

  const filtered = items;

  return (
    <AppShell>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Recurring Dues</h1>
        <MonthYearPicker year={year} month={month} onChange={(y, m) => { setYear(y); setMonth(m); }} />
      </div>
      <SegmentedTabs
        options={[
          { value: "upcoming", label: "Upcoming" },
          { value: "overdue", label: "Overdue" },
          { value: "paid", label: "Paid", count: cleared },
        ]}
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
      />
      <div style={{ marginTop: 16 }}>
        {error && <p style={{ color: "var(--loss)" }}>{error}</p>}
        {loading ? <p>Loading…</p> : filtered.length === 0 ? (
          <EmptyState title="No dues" description="Nothing in this tab for the selected month." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {filtered.map((item) => <RecurringItemCard key={item.id} item={item} />)}
          </div>
        )}
      </div>
    </AppShell>
  );
};

const RecurringDuesRoutePage = () => (<RequireAuth><RecurringDuesPage /></RequireAuth>);
export default RecurringDuesRoutePage;
