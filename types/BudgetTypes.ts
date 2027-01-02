import type { TagId } from "@/types/contracts/tagCatalog.generated";

/** Money is integer paise throughout. */

export type BudgetLimit = { tagId: TagId; amount: number };

/** What the user means to spend in a month. It holds from `month` until the next budget starts. */
export type Budget = {
  /** `YYYY-MM`. */
  month: string;
  limits: BudgetLimit[];
  /** A limit for everything together, or `null` when the tags add up to it. */
  total: number | null;
};

/** Newest first. */
export type BudgetList = { items: Budget[] };
