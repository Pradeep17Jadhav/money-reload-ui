"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/authContext";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import MonthYearPicker from "@/components/Common/MonthYearPicker/MonthYearPicker";
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";
import EventRepeatOutlinedIcon from "uireload/icons/EventRepeatOutlined";

import styles from "@/components/Recurring/RecurringPages.module.css";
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

  const monthStr = useMemo(
    () => `${year}-${String(month).padStart(2, "0")}`,
    [year, month],
  );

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
      const res = await listRecurringDues(authorisedRequest, {
        month: monthStr,
        status: tab,
      });
      setItems(res.items ?? []);
      setCleared(res.cleared ?? 0);
      setCached(key, { items: res.items ?? [], cleared: res.cleared ?? 0 });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load dues");
    } finally {
      setLoading(false);
    }
  }, [authorisedRequest, monthStr, tab]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = items;

  return (
    <WorkspacePage
      title="Recurring Dues"
      subtitle="What is coming up, what is late and what you have already paid this month."
      actions={
        <MonthYearPicker
          year={year}
          month={month}
          onChange={(y, m) => {
            setYear(y);
            setMonth(m);
          }}
        />
      }
    >
      <SegmentedTabs
        options={[
          { value: "upcoming", label: "Upcoming" },
          { value: "overdue", label: "Overdue" },
          { value: "paid", label: "Paid", count: cleared },
        ]}
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
        ariaLabel="Due status"
      />
      <div className={styles.body}>
        {error && <ErrorBanner>{error}</ErrorBanner>}
        {loading ? (
          <LoadingState label="Loading dues" />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<EventRepeatOutlinedIcon size="1.5rem" />}
            title="No dues"
            message="Nothing in this tab for the selected month."
          />
        ) : (
          <div className={styles.list}>
            {filtered.map((item) => (
              <RecurringItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </WorkspacePage>
  );
};

const RecurringDuesRoutePage = () => (
  <RequireAuth>
    <RecurringDuesPage />
  </RequireAuth>
);
export default RecurringDuesRoutePage;
