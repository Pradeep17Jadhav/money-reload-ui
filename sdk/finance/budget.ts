import type { Budget, BudgetLimit } from "@/types/BudgetTypes";

/** How spending compares with a budget. Pure; money in integer paise. */

export type BudgetRow = {
  category: string;
  limit: number;
  spent: number;
  /** Negative once the limit is passed. */
  left: number;
};

export type BudgetProgress = {
  /** What the whole month is held to. */
  limit: number;
  /** What counts against it: everything when there is a total, else only the limited categories. */
  spent: number;
  left: number;
  /** The limited categories, the closest to its limit (or the furthest past it) first. */
  rows: BudgetRow[];
  /** Spending in categories without a limit, the largest first. */
  unplanned: { category: string; spent: number }[];
};

type Spending = { expense: number; byCategory: Record<string, number> };

const sumOf = (limits: BudgetLimit[]) => limits.reduce((sum, { amount }) => sum + amount, 0);

/** The budget in force in a month: the latest that starts in it or before it. */
export const budgetFor = (budgets: Budget[], month: string): Budget | null =>
  budgets.reduce<Budget | null>(
    (found, budget) =>
      budget.month <= month && (found === null || budget.month > found.month) ? budget : found,
    null,
  );

export const budgetProgress = (budget: Budget, spending: Spending): BudgetProgress => {
  const rows = budget.limits
    .map(({ category, amount }) => {
      const spent = spending.byCategory[category] ?? 0;
      return { category, limit: amount, spent, left: amount - spent };
    })
    .sort((a, b) => b.spent / b.limit - a.spent / a.limit);
  const limited = new Set<string>(budget.limits.map(({ category }) => category));
  const unplanned = Object.entries(spending.byCategory)
    .filter(([category, spent]) => spent > 0 && !limited.has(category))
    .map(([category, spent]) => ({ category, spent }))
    .sort((a, b) => b.spent - a.spent);

  const limit = budget.total ?? sumOf(budget.limits);
  const spent =
    budget.total === null ? rows.reduce((sum, row) => sum + row.spent, 0) : spending.expense;

  return { limit, spent, left: limit - spent, rows, unplanned };
};

/** Averages are suggested in whole hundreds of rupees. */
const STEP = 10_000;

/**
 * What each category cost a month on average, rounded up to the next ₹100.
 *
 * A month without any expense was not recorded rather than free, so it is left out.
 */
export const averageSpending = (months: Spending[]): Record<string, number> => {
  const recorded = months.filter(({ expense }) => expense > 0);
  const totals: Record<string, number> = {};
  for (const { byCategory } of recorded) {
    for (const [category, spent] of Object.entries(byCategory)) {
      totals[category] = (totals[category] ?? 0) + spent;
    }
  }
  return Object.fromEntries(
    Object.entries(totals)
      .filter(([, spent]) => spent > 0)
      .map(([category, spent]) => [
        category,
        Math.ceil(spent / recorded.length / STEP) * STEP,
      ]),
  );
};

/** The days of `month` still to come, today included. Zero for a month that is over. */
export const daysLeftIn = (month: string, today: string): number => {
  const [year, number] = month.split("-").map(Number);
  const days = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const current = today.slice(0, 7);
  if (month < current) return 0;
  return month > current ? days : days - Number(today.slice(8, 10)) + 1;
};
