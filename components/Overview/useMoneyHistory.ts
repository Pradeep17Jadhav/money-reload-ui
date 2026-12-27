"use client";

import { useCallback, useMemo } from "react";
import { useLinkedExpenseFigures } from "@/components/Expenses/useLinkedExpenseFigures";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import type { AuthedRequest } from "@/services/finance/records";
import {
  getMoneyHistory,
  type LinkedSpendRow,
  type MoneyHistoryResponse,
} from "@/services/finance/overview";
import type { Expense } from "@/types/FinanceTypes";

/** Card spending that only a bill shows, which has no category of its own. */
export const UNLISTED_CARD_SPENDING = "unlisted_card_spending";

export type MonthOfMoney = {
  /** `YYYY-MM`. */
  month: string;
  /** Integer paise. */
  income: number;
  expense: number;
  /** Integer paise by expense category. */
  byCategory: Record<string, number>;
};

/** The last `count` months up to and including `month`, the oldest first. */
export const monthsUpTo = (month: string, count: number): string[] => {
  const [year, number] = month.split("-").map(Number);

  return Array.from({ length: count }, (_, index) => {
    const date = new Date(Date.UTC(year, number - count + index, 1));

    return date.toISOString().slice(0, 7);
  });
};

/**
 * A linked row shaped as the figure resolver reads it. It only uses `id`, `date`, `loanId` and
 * the installment fields; the other expense fields are not part of a linked row's figures.
 */
const asExpense = (row: LinkedSpendRow): Expense =>
  ({
    ...row,
    amount: null,
    category: null,
    title: "",
  }) as unknown as Expense;

/**
 * What came in and went out in each of the last months.
 *
 * The server sums everything it can read from stored amounts. Spending linked to a loan has no
 * stored amount, so those rows are resolved here from their loans, exactly as before.
 */
export const useMoneyHistory = (month: string, count: number) => {
  const load = useCallback(
    (request: AuthedRequest) => getMoneyHistory(request, month, count),
    [month, count],
  );
  const { data, error, isLoading } = useCachedRequest<MoneyHistoryResponse>(
    `money.history::${month}::${count}`,
    load,
  );

  const linkedExpenses = useMemo(
    () => (data?.linked ?? []).map(asExpense),
    [data],
  );
  const { figuresFor, isResolving, unresolved } =
    useLinkedExpenseFigures(linkedExpenses);

  const history = useMemo<MonthOfMoney[] | null>(() => {
    if (data === null || data === undefined || isResolving) return null;

    const byMonth = new Map<string, MonthOfMoney>(
      data.months.map((row) => [
        row.month,
        {
          month: row.month,
          income: row.income,
          expense: row.expense,
          byCategory: { ...row.byCategory },
        },
      ]),
    );

    for (const expense of linkedExpenses) {
      const row = byMonth.get(expense.date.slice(0, 7));
      if (!row) continue;

      const { amount, category } = figuresFor(expense);
      const key = category ?? "other";
      row.expense += amount ?? 0;
      row.byCategory[key] = (row.byCategory[key] ?? 0) + (amount ?? 0);
    }

    return [...byMonth.values()];
  }, [data, figuresFor, isResolving, linkedExpenses]);

  return { history, unresolved, error, isLoading: isLoading || isResolving };
};
