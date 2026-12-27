"use client";

import { useCallback, useMemo, useState } from "react";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import type { AuthedRequest } from "@/services/finance/records";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import { MonthPicker } from "uireload";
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

const RecurringDuesPage = () => {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [tab, setTab] = useState<"upcoming" | "overdue" | "paid">("upcoming");
  const monthStr = useMemo(
    () => `${year}-${String(month).padStart(2, "0")}`,
    [year, month],
  );

  const load = useCallback(
    async (request: AuthedRequest) => {
      const result = await listRecurringDues(request, {
        month: monthStr,
        status: tab,
      });
      return { items: result.items ?? [], cleared: result.cleared ?? 0 };
    },
    [monthStr, tab],
  );
  const {
    data,
    isLoading: loading,
    error,
  } = useCachedRequest<{ items: RecurringItem[]; cleared: number }>(
    `recurringDues::${monthStr}::${tab}`,
    load,
  );
  const items = data?.items ?? [];

  return (
    <WorkspacePage
      title="Recurring Dues"
      subtitle="What is coming up, what is late and what you have already paid this month."
      actions={
        <MonthPicker
          size="sm"
          value={monthStr}
          onValueChange={(value) => {
            if (!value) return;
            const [y, m] = value.split("-").map(Number);
            setYear(y);
            setMonth(m);
          }}
          format="MMMM YYYY"
          min="2000-01"
          max="2100-12"
        />
      }
    >
      <SegmentedTabs
        options={[
          { value: "upcoming", label: "Upcoming" },
          { value: "overdue", label: "Overdue" },
          { value: "paid", label: "Paid", count: data?.cleared ?? 0 },
        ]}
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
        ariaLabel="Due status"
      />
      <div className={styles.body}>
        {error && <ErrorBanner>{error}</ErrorBanner>}
        {loading ? (
          <LoadingState label="Loading dues" />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<EventRepeatOutlinedIcon size="1.5rem" />}
            title="No dues"
            message="Nothing in this tab for the selected month."
          />
        ) : (
          <div className={styles.list}>
            {items.map((item) => (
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
