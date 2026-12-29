/** Money is integer paise throughout. "EPF" is the balance; the pension part is apart from it. */

export type PfContribution = {
  employee: number;
  voluntary: number;
  employer: number;
  pension: number;
};

export type PfSummary = {
  /** Both shares with their interest, without the pension part. */
  total: number;
  employee: number;
  employer: number;
  pension: number;
  interest: number;
  /** The part of `total` that is this year's interest, added at the end of March. */
  pendingInterest: number;
  invested: number;
  /** `YYYY-MM`, the last month counted. */
  upTo: string;
};

export type PfYear = PfContribution & {
  financialYear: string;
  ratePercent: number;
  isRateNotified: boolean;
  opening: number;
  interest: number;
  /** What a passbook balance changed. */
  adjustment: number;
  closing: number;
  pensionClosing: number;
  isComplete: boolean;
};

export type PfMonth = PfContribution & {
  month: string;
  interest: number;
  adjustment: number;
  balance: number;
  pensionBalance: number;
};

/** A balance the user copied from their passbook. */
export type PfBalance = {
  id: string;
  asOf: string;
  employee: number;
  employer: number;
  pension: number;
  /** `YYYY-MM`, the last salary month already in the balance. */
  includedUpTo: string;
  notes: string | null;
};

export type PfBalancePayload = Omit<PfBalance, "id">;

export type PfAccount = {
  summary: PfSummary;
  rate: { financialYear: string; percent: number; isNotified: boolean };
  /** What goes in this month; `null` without a salary for it. */
  monthly: PfContribution | null;
  yearEnd: {
    total: number;
    employee: number;
    employer: number;
    pension: number;
    year: PfYear | null;
  };
  /** Newest first. */
  years: PfYear[];
  /** Newest first. */
  months: PfMonth[];
  /** Newest first. */
  balances: PfBalance[];
  hasSalary: boolean;
};
