"use client";

import { useCallback, useMemo } from "react";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { getUnregisteredSpend, listExpenses } from "@/services/finance/records";
import type { AuthedRequest } from "@/services/finance/records";
import { MAX_PAGE_LIMIT } from "@/constants/records";
import { useLinkedExpenseFigures } from "@/components/Expenses/useLinkedExpenseFigures";
import type { ExpenseTotals } from "@/components/Expenses/ExpenseConfig";
import { InstallmentStatus, type Expense } from "@/types/FinanceTypes";
import { usePrepaymentExpenses } from "@/components/Expenses/usePrepaymentExpenses";
import { isCardBill } from "@/components/Expenses/ExpenseConfig";

/**
 * Whether an expense is money spent. A card bill payment settles purchases that are expenses
 * already, and an instalment marked not required did not happen.
 */
export const isSpending = (expense: Expense): boolean =>
  !isCardBill(expense) &&
  expense.installmentStatus !== InstallmentStatus.NOT_REQUIRED;

const NO_EXPENSES: Expense[] = [];

/** Pages of expenses read for one total: 1,000 records. */
const MAX_EXPENSE_PAGES = 10;

const EMPTY: ExpenseTotals = {
  totalExpense: 0,
  essentialTotal: 0,
  nonEssentialTotal: 0,
  recordCount: 0,
  linkedExpenses: 0,
  cardBillCount: 0,
  cardBillTotal: 0,
  unregisteredTotal: 0,
  unresolved: 0,
  isLoading: true,
  error: null,
};

/**
 * Totals computed in the browser, across every expense the user holds.
 *
 * The API's own summary sums *stored* amounts, and a linked expense stores none — its amount
 * is read from that loan's amortisation at the expense's own month. A total taken from the
 * server would omit every linked expense, so these are summed from the expenses themselves with
 * each link resolved first.
 *
 * The expenses page and the dashboard both show these, so that they cannot disagree.
 */
export const useExpenseTotals = (
  reloadToken = 0,
  from?: string,
  to?: string
): ExpenseTotals => {
  /*
   * Every page of the month, not only the first: a total over one page of a busy month would
   * come out short with nothing to say so. Capped at the same ten pages the Overview reads.
   */
  const load = useCallback(
    async (request: AuthedRequest) => {
      const range = {
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
      };
      const read = (page: number) =>
        listExpenses(request, { ...range, limit: MAX_PAGE_LIMIT, page });
      const first = await read(1);
      const pages = Math.min(first.meta.totalPages, MAX_EXPENSE_PAGES);
      const rest = await Promise.all(
        Array.from({ length: Math.max(pages - 1, 0) }, (_, index) => read(index + 2))
      );

      return [first, ...rest].flatMap(({ items }) => items);
    },
    [from, to]
  );
  const { data, isLoading: isLoadingList, error } = useCachedRequest(
    `expenses.all::${from ?? ""}::${to ?? ""}`,
    load,
    reloadToken
  );
  const expenses = data ?? NO_EXPENSES;
  // Card spending that only a bill shows. It is no expense record, so it is read on its own.
  const loadUnregistered = useCallback(
    (request: AuthedRequest) =>
      getUnregisteredSpend(request, { ...(from ? { from } : {}), ...(to ? { to } : {}) }),
    [from, to]
  );
  const unregistered = useCachedRequest(
    `cards.unregistered::${from ?? ""}::${to ?? ""}`,
    loadUnregistered,
    reloadToken
  );
  const unregisteredTotal = unregistered.data?.totalAmount ?? 0;

  const { figuresFor, isResolving, unresolved } = useLinkedExpenseFigures(
    expenses,
    reloadToken
  );

  // Prepayments are in the loan's saved calculation, so they are no record of the list.
  const prepayments = usePrepaymentExpenses(from, to, reloadToken);

  const totals = useMemo<ExpenseTotals>(() => {
    // Without the loans the total would first be shown too low, and then jump.
    if (isLoadingList || isResolving || unregistered.isLoading || prepayments.isLoading) {
      return EMPTY;
    }

    let totalExpense = 0;
    let essentialTotal = 0;
    let linkedExpenses = 0;
    let cardBillCount = 0;
    let cardBillTotal = 0;
    let recordCount = 0;

    for (const expense of expenses) {
      // A credit card bill payment settles card purchases that are already expenses of their
      // own. Counting it as spending as well would count that money twice.
      if (isCardBill(expense)) {
        cardBillCount += 1;
        cardBillTotal += expense.amount ?? 0;
        continue;
      }

      if (!isSpending(expense)) {
        continue;
      }
      recordCount += 1;

      const figures = figuresFor(expense);

      if (figures.isImported) {
        linkedExpenses += 1;
      }

      // An unreadable linked expense adds nothing. It is counted in `unresolved` instead, so
      // the total that is short says how much of itself is missing rather than looking complete.
      const amount = figures.amount ?? 0;
      totalExpense += amount;

      if (expense.isEssential) {
        essentialTotal += amount;
      }
    }

    for (const { amount } of prepayments.rows) {
      totalExpense += amount ?? 0;
      essentialTotal += amount ?? 0;
    }

    totalExpense += unregisteredTotal;

    return {
      totalExpense,
      essentialTotal,
      // Derived rather than summed separately, so the two parts cannot disagree with the whole.
      nonEssentialTotal: totalExpense - essentialTotal,
      recordCount,
      linkedExpenses,
      cardBillCount,
      cardBillTotal,
      unregisteredTotal,
      unresolved,
      isLoading: false,
      // A list that could not be read has no total. Callers must not show it as zero.
      error: error ?? unregistered.error,
    };
  }, [
    error,
    expenses,
    figuresFor,
    isLoadingList,
    isResolving,
    prepayments.isLoading,
    prepayments.rows,
    unregistered.error,
    unregistered.isLoading,
    unregisteredTotal,
    unresolved,
  ]);

  return totals;
};