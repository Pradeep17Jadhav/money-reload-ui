"use client";

import { useCallback, useMemo } from "react";
import { isSpending } from "@/components/Expenses/useExpenseTotals";
import { useLinkedExpenseFigures } from "@/components/Expenses/useLinkedExpenseFigures";
import { MAX_PAGE_LIMIT } from "@/constants/records";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { getUnregisteredSpend, listExpenses } from "@/services/finance/records";
import type { AuthedRequest } from "@/services/finance/records";
import { getTransactionsSummary } from "@/services/finance/transactions";
import type { Expense } from "@/types/FinanceTypes";

/** Pages read at most: 1,000 expenses. */
const MAX_PAGES = 10;
const NO_EXPENSES: Expense[] = [];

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

const listEveryExpense = async (
  request: AuthedRequest,
  range: { from: string; to: string },
): Promise<Expense[]> => {
  const read = (page: number) => listExpenses(request, { ...range, limit: MAX_PAGE_LIMIT, page });
  const first = await read(1);
  const pages = Math.min(first.meta.totalPages, MAX_PAGES);
  const rest = await Promise.all(
    Array.from({ length: Math.max(pages - 1, 0) }, (_, index) => read(index + 2)),
  );

  return [first, ...rest].flatMap(({ items }) => items);
};

/**
 * What came in and went out in each of the last months.
 *
 * Expenses are added up here, by the rules of `useExpenseTotals`, and not taken from the API's
 * summary: a loan instalment stores no amount, so the summary leaves it out.
 */
export const useMoneyHistory = (month: string, count: number) => {
  const months = useMemo(() => monthsUpTo(month, count), [month, count]);
  const load = useCallback(
    async (request: AuthedRequest) => {
      const [year, number] = month.split("-").map(Number);
      const lastDay = new Date(Date.UTC(year, number, 0)).getUTCDate();
      const range = { from: `${months[0]}-01`, to: `${month}-${lastDay}` };
      const [expenses, unlisted, income] = await Promise.all([
        listEveryExpense(request, range),
        getUnregisteredSpend(request, range),
        getTransactionsSummary(request, { ...range, type: "income" }),
      ]);

      return { expenses, unlisted: unlisted.items, income: income.months };
    },
    [month, months],
  );
  const { data, error, isLoading } = useCachedRequest(`money.history::${month}::${count}`, load);
  const expenses = data?.expenses ?? NO_EXPENSES;
  const { figuresFor, isResolving, unresolved } = useLinkedExpenseFigures(expenses);

  const history = useMemo<MonthOfMoney[] | null>(() => {
    if (data === null || isResolving) return null;

    const byMonth = new Map(
      months.map((key): [string, MonthOfMoney] => [
        key,
        { month: key, income: 0, expense: 0, byCategory: {} },
      ]),
    );
    const spend = (date: string, category: string, amount: number) => {
      const row = byMonth.get(date.slice(0, 7));
      if (!row) return;
      row.expense += amount;
      row.byCategory[category] = (row.byCategory[category] ?? 0) + amount;
    };

    for (const expense of data.expenses) {
      if (!isSpending(expense)) continue;
      const { amount, category } = figuresFor(expense);
      spend(expense.date, category ?? "other", amount ?? 0);
    }
    for (const { date, amount } of data.unlisted) spend(date, UNLISTED_CARD_SPENDING, amount);
    for (const { month: key, incomeAmount } of data.income) {
      const row = byMonth.get(key);
      if (row) row.income = incomeAmount;
    }

    return [...byMonth.values()];
  }, [data, figuresFor, isResolving, months]);

  return { history, unresolved, error, isLoading: isLoading || isResolving };
};
