import type { ExpenseCategory } from "@/types/contracts/enums.generated";

/** Money is integer paise throughout. */

export type BudgetLimit = { category: ExpenseCategory; amount: number };

/** What the user means to spend in a month. It holds from `month` until the next budget starts. */
export type Budget = {
  /** `YYYY-MM`. */
  month: string;
  limits: BudgetLimit[];
  /** A limit for everything together, or `null` when the categories add up to it. */
  total: number | null;
};

/** Newest first. */
export type BudgetList = { items: Budget[] };
