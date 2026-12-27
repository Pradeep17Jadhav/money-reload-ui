"use client";

import { Snackbar, Tooltip } from "uireload";
import { useMemo, useState } from "react";
import type { Tone } from "uireload";
import { IconButton } from "@/components/Elements";
import RecurringItemForm from "@/components/Recurring/RecurringItemForm/RecurringItemForm";
import { useAuth } from "@/contexts/authContext";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import {
  listRecurringItems,
  updateRecurringItem,
  removeRecurringItem,
} from "@/services/finance/recurring";
import type { RecurringItem } from "@/types/FinanceTypes";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import AddButton from "@/components/Common/AddButton/AddButton";
import {
  CardGrid,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  LoadingState,
  RecordCard,
  StatusPill,
  WorkspacePage,
} from "@/components/Workspace";
import SummaryTiles from "@/components/Records/SummaryTiles/SummaryTiles";
import { usePendingDelete } from "@/hooks/Common/usePendingDelete";
import {
  formatFrequency,
  monthlyEquivalent,
  yearlyEquivalent,
} from "@/sdk/finance/recurring";
import PauseOutlinedIcon from "uireload/icons/PauseOutlined";
import PlayOutlinedIcon from "uireload/icons/PlayOutlined";
import StopOutlinedIcon from "uireload/icons/StopOutlined";
import { getSubscriptionPreset } from "@/constants/subscriptions";
import { formatPaise } from "@/helpers/money";
import styles from "./SubscriptionsRoutePage.module.css";

const STATUS_TONE = {
  active: "success",
  paused: "warning",
  stopped: "neutral",
} satisfies Record<string, Tone>;

const SubscriptionsPage = () => {
  const { authorisedRequest } = useAuth();
  const { items, loading, error, setItems, setError, reload } =
    useCachedList<RecurringItem>("recurringItems", listRecurringItems);
  // "new" adds a subscription; an item edits it; null leaves the form closed.
  const [form, setForm] = useState<RecurringItem | "new" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const subscriptions = useMemo(
    () => items.filter((i) => i.tagId === "subscriptions"),
    [items],
  );

  const setStatus = async (
    item: RecurringItem,
    status: "active" | "paused" | "stopped",
  ) => {
    const prev = items;
    const next = items.map((i) => (i.id === item.id ? { ...i, status } : i));
    setItems(next);
    try {
      await updateRecurringItem(authorisedRequest, item.id, { status });
    } catch (e) {
      setItems(prev);
      setError(e instanceof Error ? e.message : "Update failed");
    }
  };

  const deletion = usePendingDelete<RecurringItem>(async (item) => {
    try {
      await removeRecurringItem(authorisedRequest, item.id);
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    }
  });

  /** What the active subscriptions cost, as a monthly and a yearly figure (integer paise). */
  const summaryTiles = useMemo(() => {
    const active = subscriptions.filter(
      (item) => item.status === "active" && item.fixedAmount !== null,
    );
    if (subscriptions.length === 0) return [];
    const monthly = active.reduce(
      (sum, item) =>
        sum + monthlyEquivalent(item.fixedAmount ?? 0, item.frequency),
      0,
    );
    const yearly = active.reduce(
      (sum, item) =>
        sum + yearlyEquivalent(item.fixedAmount ?? 0, item.frequency),
      0,
    );
    return [
      {
        label: "Active",
        value: String(active.length),
        subValue: `of ${subscriptions.length} subscriptions`,
      },
      {
        label: "Per month",
        value: formatPaise(monthly),
        subValue: "active subscriptions",
      },
      {
        label: "Per year",
        value: formatPaise(yearly),
        subValue: "if nothing changes",
      },
    ];
  }, [subscriptions]);

  return (
    <WorkspacePage
      title="Subscriptions"
      subtitle="Streaming, software and memberships, and what they add up to."
      actions={<AddButton onClick={() => setForm("new")}>Add subscription</AddButton>}
    >
      {error && <ErrorBanner>{error}</ErrorBanner>}
      {!loading && (
        <SummaryTiles tiles={summaryTiles} isLoading={false} error={null} />
      )}
      {loading ? (
        <LoadingState label="Loading subscriptions" />
      ) : subscriptions.length === 0 ? (
        <EmptyState
          title="No subscriptions yet"
          message="Add subscriptions like Netflix, Prime, ChatGPT and more."
        />
      ) : (
        <CardGrid>
          {subscriptions.map((item) => {
            const preset = getSubscriptionPreset(item.title);
            return (
              <RecordCard
                key={item.id}
                testId="subscription-card"
                noun="subscription"
                leading={
                  preset?.iconUrl ? (
                    <img
                      src={preset.iconUrl}
                      alt=""
                      width={28}
                      height={28}
                      className={styles.icon}
                    />
                  ) : (
                    <span className={styles.initial}>
                      {item.title.charAt(0).toUpperCase()}
                    </span>
                  )
                }
                title={item.title}
                subtitle={formatFrequency(item.frequency)}
                trailing={
                  <StatusPill
                    tone={
                      STATUS_TONE[item.status as keyof typeof STATUS_TONE] ??
                      "neutral"
                    }
                  >
                    {item.status}
                  </StatusPill>
                }
                stats={[
                  {
                    label: "Amount",
                    value:
                      item.fixedAmount !== null
                        ? formatPaise(item.fixedAmount)
                        : "Variable",
                    strong: true,
                  },
                  { label: "Next due", value: item.nextDueDate || "—" },
                  {
                    label: "Started",
                    value: item.anchorDate?.slice(0, 10) || "—",
                  },
                  {
                    label: "Per month",
                    value:
                      item.fixedAmount !== null
                        ? formatPaise(
                            monthlyEquivalent(item.fixedAmount, item.frequency),
                          )
                        : "—",
                  },
                ]}
                onEdit={() => setForm(item)}
                onDelete={() => deletion.ask(item)}
                extraActions={
                  <>
                    {item.status !== "active" && (
                      <Tooltip label="Resume">
                        <IconButton
                          size="sm"
                          onClick={() => void setStatus(item, "active")}
                          aria-label="Resume subscription"
                        >
                          <PlayOutlinedIcon size="1.25rem" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {item.status === "active" && (
                      <Tooltip label="Pause">
                        <IconButton
                          size="sm"
                          onClick={() => void setStatus(item, "paused")}
                          aria-label="Pause subscription"
                        >
                          <PauseOutlinedIcon size="1.25rem" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {item.status !== "stopped" && (
                      <Tooltip label="Stop">
                        <IconButton
                          size="sm"
                          onClick={() => void setStatus(item, "stopped")}
                          aria-label="Stop subscription"
                        >
                          <StopOutlinedIcon size="1.25rem" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </>
                }
              />
            );
          })}
        </CardGrid>
      )}

      {form !== null && (
        <RecurringItemForm
          key={form === "new" ? "new" : form.id}
          isSubscription
          item={form === "new" ? undefined : form}
          onClose={() => setForm(null)}
          onSaved={(_saved, problem) => {
            setForm(null);
            setNotice(problem);
            reload();
          }}
        />
      )}
      <Snackbar open={notice !== null} onClose={() => setNotice(null)} placement="bottom-center">
        {notice ?? ""}
      </Snackbar>
      <ConfirmDialog
        open={deletion.isOpen}
        title="Delete subscription"
        message="This subscription and its reminders will be removed."
        busy={deletion.isDeleting}
        onCancel={deletion.cancel}
        onConfirm={() => {
          void deletion.confirm();
        }}
      />
    </WorkspacePage>
  );
};

const SubscriptionsRoutePage = () => (
  <RequireAuth>
    <SubscriptionsPage />
  </RequireAuth>
);
export default SubscriptionsRoutePage;
