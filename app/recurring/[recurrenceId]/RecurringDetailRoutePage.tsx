"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/authContext";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import {
  getRecurringItem,
  removeRecurringItem,
  createRecurringPayment,
} from "@/services/finance/recurring";
import type { RecurringItem } from "@/types/FinanceTypes";
import {
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  LoadingState,
  RecordCard,
  StatusPill,
  WorkspacePage,
} from "@/components/Workspace";
import { usePendingDelete } from "@/hooks/Common/usePendingDelete";
import { formatPaise } from "@/helpers/money";
import { formatDateOnly } from "@/helpers/dates";
import { formatFrequency } from "@/sdk/finance/recurring";
import { PATHS } from "@/constants/path";

import styles from "@/components/Recurring/RecurringPages.module.css";

const RecurringDetailPage = () => {
  const { authorisedRequest } = useAuth();
  const params = useParams();
  const router = useRouter();
  const id = String(params?.recurrenceId ?? "");
  const [item, setItem] = useState<RecurringItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getRecurringItem(authorisedRequest, id);
        setItem(res);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    })();
  }, [authorisedRequest, id]);

  const markPaid = async () => {
    if (!item) return;
    try {
      await createRecurringPayment(authorisedRequest, item.id, {
        dueDate: item.nextDueDate ?? item.anchorDate,
        amount: item.fixedAmount ?? 0,
      });
      const res = await getRecurringItem(authorisedRequest, id);
      setItem(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed");
    }
  };

  const deletion = usePendingDelete<string>(async (itemId) => {
    try {
      await removeRecurringItem(authorisedRequest, itemId);
      router.push(PATHS.RECURRING_ITEMS);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    }
  });

  if (loading) {
    return <LoadingState label="Loading recurring item" />;
  }

  return (
    <WorkspacePage
      title={item?.title ?? "Recurring item"}
      subtitle={item ? formatFrequency(item.frequency) : undefined}
      actions={
        item ? (
          <>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => deletion.ask(item.id)}
            >
              Delete
            </button>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={() => void markPaid()}
            >
              Mark paid
            </button>
          </>
        ) : undefined
      }
    >
      {error && <ErrorBanner>{error}</ErrorBanner>}
      {!item ? (
        !error && (
          <EmptyState
            title="Not found"
            message="This recurring item may have been deleted."
          />
        )
      ) : (
        <RecordCard
          title={item.title}
          subtitle={
            item.tagId
              ? `${item.tagId}${item.subtagId ? ` / ${item.subtagId}` : ""}`
              : undefined
          }
          trailing={
            <StatusPill tone={item.status === "active" ? "success" : "neutral"}>
              {item.status}
            </StatusPill>
          }
          stats={[
            {
              label: "Amount",
              value:
                item.amountMode === "fixed" && item.fixedAmount !== null
                  ? formatPaise(item.fixedAmount)
                  : "Variable",
              strong: true,
            },
            {
              label: "Frequency",
              value: formatFrequency(item.frequency),
              strong: true,
            },
            {
              label: "Next due",
              value: item.nextDueDate ? formatDateOnly(item.nextDueDate) : "—",
            },
            { label: "Days until due", value: item.daysUntilDue ?? "—" },
            { label: "Due state", value: item.dueState ?? "—" },
          ]}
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

const RecurringDetailRoutePage = () => (
  <RequireAuth>
    <RecurringDetailPage />
  </RequireAuth>
);
export default RecurringDetailRoutePage;
