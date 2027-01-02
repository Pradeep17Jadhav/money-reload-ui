import type { AuthedRequest } from "@/services/finance/records";

/**
 * One month of the Overview's money history, as the server sums it: non-linked spending by
 * tag, card spending that only a bill shows (under `unlisted_card_spending`), and income.
 * Integer paise.
 */
export type MoneyHistoryRow = {
  /** `YYYY-MM`. */
  month: string;
  income: number;
  expense: number;
  byTag: Record<string, number>;
};

/**
 * A spending row linked to a loan. Its amount is read from the loan on the browser, at the
 * expense's own month, so the server returns the row and not a figure.
 */
export type LinkedSpendRow = {
  id: string;
  /** `YYYY-MM-DD`. */
  date: string;
  loanId: string;
  tagId: string | null;
  subtagId: string | null;
  installmentStatus: string | null;
};

export type MoneyHistoryResponse = {
  months: MoneyHistoryRow[];
  linked: LinkedSpendRow[];
};

export const getMoneyHistory = (
  request: AuthedRequest,
  month: string,
  count: number,
) =>
  request<MoneyHistoryResponse>(
    `/overview/money-history?month=${month}&count=${count}`,
  );
