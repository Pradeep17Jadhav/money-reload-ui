"use client";

import { useCallback } from "react";
import { useParams } from "next/navigation";
import RecurringItemForm from "@/components/Recurring/RecurringItemForm/RecurringItemForm";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import { EmptyState, ErrorBanner, LoadingState } from "@/components/Workspace";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import type { AuthedRequest } from "@/services/finance/records";
import { getRecurringItem } from "@/services/finance/recurring";
import type { RecurringItem } from "@/types/FinanceTypes";

const RecurringEditPage = () => {
  const params = useParams();
  const id = String(params?.recurrenceId ?? "");
  const load = useCallback((request: AuthedRequest) => getRecurringItem(request, id), [id]);
  const {
    data: item,
    isLoading,
    error,
  } = useCachedRequest<RecurringItem>(`recurringItem::${id}`, load);

  if (isLoading) return <LoadingState label="Loading recurring item" />;
  if (item) return <RecurringItemForm key={item.id} item={item} />;

  return error ? (
    <ErrorBanner>{error}</ErrorBanner>
  ) : (
    <EmptyState title="Not found" message="This recurring item may have been deleted." />
  );
};

/** `/recurring/[id]/edit`: every field of a recurring item, with its colour and alerts. */
const RecurringEditRoutePage = () => (
  <RequireAuth>
    <RecurringEditPage />
  </RequireAuth>
);

export default RecurringEditRoutePage;
