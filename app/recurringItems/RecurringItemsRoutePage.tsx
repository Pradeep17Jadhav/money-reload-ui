"use client";

import { useState } from "react";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import { PATHS } from "@/constants/path";
import AddButton from "@/components/Common/AddButton/AddButton";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";
import RepeatIcon from "uireload/icons/Repeat";
import { formatFrequency } from "@/sdk/finance/recurring";

import styles from "@/components/Recurring/RecurringPages.module.css";
import RecurringItemCard from "@/components/Recurring/RecurringItemCard/RecurringItemCard";
import { listRecurringItems } from "@/services/finance/recurring";
import type { RecurringItem } from "@/types/FinanceTypes";

const FREQUENCY_GROUPS = [
  "daily",
  "weekly",
  "biweekly",
  "monthly",
  "bimonthly",
  "quarterly",
  "half_yearly",
  "yearly",
];

const RecurringItemsPage = () => {
  const [tab, setTab] = useState<"active" | "paused" | "stopped">("active");
  const { items, loading, error } = useCachedList<RecurringItem>(
    "recurringItems",
    listRecurringItems,
  );

  const filtered = items.filter((item) => item.status === tab);
  const grouped = FREQUENCY_GROUPS.map((freq) => ({
    freq,
    items: filtered.filter((item) => item.frequency === freq),
  })).filter((g) => g.items.length > 0);

  return (
    <WorkspacePage
      title="Recurring Items"
      subtitle="Rent, bills, SIPs and anything else that repeats, grouped by how often."
      actions={
        <AddButton href={PATHS.RECURRING_ITEMS_NEW}>
          Add recurring item
        </AddButton>
      }
    >
      <SegmentedTabs
        options={[
          { value: "active", label: "Active" },
          { value: "paused", label: "Paused" },
          { value: "stopped", label: "Stopped" },
        ]}
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
        ariaLabel="Item status"
      />
      <div className={styles.body}>
        {error && <ErrorBanner>{error}</ErrorBanner>}
        {loading ? (
          <LoadingState label="Loading recurring items" />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<RepeatIcon size="1.5rem" />}
            title="No recurring items"
            message="Nothing in this tab."
          />
        ) : (
          <div className={styles.groups}>
            {grouped.map((group) => (
              <section
                key={group.freq}
                aria-label={formatFrequency(group.freq)}
              >
                <h2 className={styles.groupTitle}>
                  {formatFrequency(group.freq)}
                  <span className={styles.groupCount}>
                    {group.items.length}
                  </span>
                </h2>
                <div className={styles.list}>
                  {group.items.map((item) => (
                    <RecurringItemCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </WorkspacePage>
  );
};

const RecurringItemsRoutePage = () => (
  <RequireAuth>
    <RecurringItemsPage />
  </RequireAuth>
);
export default RecurringItemsRoutePage;
