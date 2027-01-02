"use client";

import { useCallback, useMemo } from "react";
import { todayAsDateOnly } from "@/helpers/dates";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { listDues } from "@/services/finance/dues";
import { listRecurringItems } from "@/services/finance/recurring";
import type { AuthedRequest } from "@/services/finance/records";
import { Destination, PaymentMode } from "@/types/FinanceTypes";
import type { Expense, RecurringItem } from "@/types/FinanceTypes";
import type { DueEntry } from "@/types/DueTypes";
import type { TagId, SubtagId } from "@/types/contracts/tagCatalog.generated";

/** A row for something still to be paid. It is shaped as an expense, and is no record. */
export type PendingExpense = Expense & { pending: DueEntry };

export const isPendingExpense = (expense: Expense): expense is PendingExpense => "pending" in expense;

const asRow = (entry: DueEntry, item: RecurringItem | undefined): PendingExpense => ({
  id: `pending:${entry.id}`,
  createdAt: "",
  deletedAt: null,
  updatedAt: "",
  title: entry.title,
  amount: entry.amount,
  date: entry.date,
  // A flexible loan has no tag of its own: its payments take the EMI tag of its type.
  tagId: entry.source === "loan_payment" ? "emi" : (entry.tagId as TagId | null),
  subtagId:
    entry.source === "loan_payment"
      ? ((entry.category === "home" ? "house" : entry.category) as SubtagId)
      : entry.subtagId,
  loanId: null,
  paymentMode: PaymentMode.OTHER,
  bankId: null,
  cardId: null,
  destination: Destination.BANK_ACCOUNT,
  merchant: null,
  reason: null,
  reference: null,
  isEssential: item?.isEssential ?? false,
  notes: null,
  pending: entry,
});

/**
 * The recurring items and flexible loan payments of a month that are not paid yet. Loan instalments
 * are expense records already, so they are not repeated here.
 */
export const usePendingExpenses = (from: string, to: string, reloadToken = 0) => {
  const today = todayAsDateOnly();
  // Next month and later are not pending yet.
  const isAhead = from.slice(0, 7) > today.slice(0, 7);
  const load = useCallback(
    (request: AuthedRequest) => listDues(request, { from, to, today }),
    [from, to, today],
  );
  const { data } = useCachedRequest(isAhead ? null : `dues.pending::${from}::${today}`, load, reloadToken);
  const { items: recurring } = useCachedList<RecurringItem>("recurringItems", (request) =>
    listRecurringItems(request),
  );

  return useMemo(() => {
    const items = new Map(recurring.map((item) => [item.id, item]));

    return (data ?? [])
      .filter(
        (entry) =>
          (entry.source === "recurring" || entry.source === "loan_payment") &&
          (entry.status === "upcoming" || entry.status === "overdue"),
      )
      // An item that takes no payment makes no expense.
      .filter((entry) => items.get(entry.sourceId)?.requiresPayment !== false)
      .map((entry) => asRow(entry, items.get(entry.sourceId)));
  }, [data, recurring]);
};
