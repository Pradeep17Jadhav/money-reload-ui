"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMediaQuery } from "uireload";
import { useAuth } from "@/contexts/authContext";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import { usePendingDelete } from "@/hooks/Common/usePendingDelete";
import { forgetCached } from "@/helpers/localCache";
import { PATHS } from "@/constants/path";
import AddButton from "@/components/Common/AddButton/AddButton";
import ListRow from "@/components/Common/ListRow/ListRow";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import {
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";
import RepeatIcon from "uireload/icons/Repeat";
import { formatFrequency } from "@/sdk/finance/recurring";
import {
  createRecurringPayment,
  listRecurringItems,
  removeRecurringItem,
} from "@/services/finance/recurring";
import type { RecurringItem } from "@/types/FinanceTypes";

import styles from "@/components/Recurring/RecurringPages.module.css";
import RecurringItemCard, {
  amountTextOf,
  dueTextOf,
} from "@/components/Recurring/RecurringItemCard/RecurringItemCard";
import RecurringDetailDialog from "@/components/Recurring/RecurringDetailDialog/RecurringDetailDialog";
import RecurringItemForm from "@/components/Recurring/RecurringItemForm/RecurringItemForm";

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

const errorText = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

const RecurringItemsPage = () => {
  const { authorisedRequest } = useAuth();
  const router = useRouter();
  const search = useSearchParams();
  const isPhone = useMediaQuery("(max-width: 600px)");
  const [tab, setTab] = useState<"active" | "paused" | "stopped">("active");
  const { items, loading, error, reload } = useCachedList<RecurringItem>(
    "recurringItems",
    listRecurringItems,
  );
  const [openedId, setOpenedId] = useState<string | null>(null);
  // "new" adds an item; an item edits it; null leaves the form closed.
  const [form, setForm] = useState<RecurringItem | "new" | null>(
    search.get("new") === "1" ? "new" : null,
  );
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const opened = items.find((item) => item.id === openedId) ?? null;
  const filtered = items.filter((item) => item.status === tab);
  const grouped = FREQUENCY_GROUPS.map((freq) => ({
    freq,
    items: filtered.filter((item) => item.frequency === freq),
  })).filter((g) => g.items.length > 0);

  const finishForm = () => {
    setForm(null);
    // The "New" link opens the form with ?new=1; closing it leaves the address clean.
    if (search.get("new")) router.replace(PATHS.RECURRING_ITEMS);
  };

  const deletion = usePendingDelete<string>(async (itemId) => {
    setActionError(null);
    try {
      await removeRecurringItem(authorisedRequest, itemId);
      forgetCached("recurringItems");
      forgetCached(`recurringItem::${itemId}`);
      setOpenedId(null);
      reload();
    } catch (e) {
      setActionError(errorText(e, "Delete failed"));
    }
  });

  const markPaid = async (item: RecurringItem) => {
    setBusy(true);
    setActionError(null);
    try {
      await createRecurringPayment(authorisedRequest, item.id, {
        dueDate: item.nextDueDate ?? item.anchorDate,
        amount: item.fixedAmount ?? 0,
      });
      forgetCached(`recurringItem::${item.id}`);
      reload();
    } catch (e) {
      setActionError(errorText(e, "Payment failed"));
    } finally {
      setBusy(false);
    }
  };

  const openItem = (item: RecurringItem) => {
    setActionError(null);
    setOpenedId(item.id);
  };

  const phoneRows = (
    <section className={styles.sheet} aria-label="List" data-testid="recurring-sheet">
      <SegmentedTabs
        fullWidth
        ariaLabel="Item status"
        options={[
          { value: "active", label: "Active" },
          { value: "paused", label: "Paused" },
          { value: "stopped", label: "Stopped" },
        ]}
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
      />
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
        <div className={styles.rows}>
          {filtered.map((item) => (
            <ListRow
              key={item.id}
              icon={<RepeatIcon size="1.4rem" aria-hidden="true" />}
              color="var(--primary)"
              title={item.title}
              amount={amountTextOf(item)}
              status={dueTextOf(item)}
              what={formatFrequency(item.frequency)}
              date={item.nextDueDate ?? null}
              tone={item.dueState === "overdue" ? "late" : undefined}
              onOpen={() => openItem(item)}
              testId="recurring-row"
            />
          ))}
        </div>
      )}
    </section>
  );

  const desktopGroups = (
    <>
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
              <section key={group.freq} aria-label={formatFrequency(group.freq)}>
                <h2 className={styles.groupTitle}>
                  {formatFrequency(group.freq)}
                  <span className={styles.groupCount}>{group.items.length}</span>
                </h2>
                <div className={styles.list}>
                  {group.items.map((item) => (
                    <RecurringItemCard key={item.id} item={item} onOpen={openItem} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </>
  );

  return (
    <WorkspacePage
      title="Recurring Items"
      subtitle="Rent, bills, SIPs and anything else that repeats, grouped by how often."
      actions={
        <AddButton onClick={() => setForm("new")}>Add recurring item</AddButton>
      }
    >
      {isPhone ? phoneRows : desktopGroups}

      {opened && (
        <RecurringDetailDialog
          key={opened.id}
          item={opened}
          busy={busy || deletion.isDeleting}
          error={actionError}
          onClose={() => setOpenedId(null)}
          onEdit={() => {
            setOpenedId(null);
            setForm(opened);
          }}
          onDelete={() => deletion.ask(opened.id)}
          onMarkPaid={() => void markPaid(opened)}
        />
      )}

      {form !== null && (
        <RecurringItemForm
          key={form === "new" ? "new" : form.id}
          item={form === "new" ? undefined : form}
          onClose={finishForm}
          onSaved={() => {
            reload();
            finishForm();
          }}
        />
      )}

      <ConfirmDialog
        open={deletion.isOpen}
        title="Delete recurring item"
        message="This recurring item and its payment history will be removed."
        busy={deletion.isDeleting}
        onCancel={deletion.cancel}
        onConfirm={() => {
          void deletion.confirm();
        }}
      />
    </WorkspacePage>
  );
};

const RecurringItemsRoutePage = () => (
  <RequireAuth>
    <Suspense fallback={<LoadingState label="Loading recurring items" />}>
      <RecurringItemsPage />
    </Suspense>
  </RequireAuth>
);

export default RecurringItemsRoutePage;
