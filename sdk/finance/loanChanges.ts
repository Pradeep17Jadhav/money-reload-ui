import type { AmortisationRow } from "@/types/Loan/LoanTypes";
import type { AmortisationSchedule } from "./amortisation";

/** A figure that can change during the loan: what it began as, and what it is after the last change. */
export type ChangedFigure = {
  original: number;
  current: number;
  /** `YYYYMM` the current figure applies from, or null when it never changed. */
  since: number | null;
};

export type LoanChanges = {
  emi: ChangedFigure;
  /** Annual rate, as a percentage. */
  rate: ChangedFigure;
  originalMonths: number;
  actualMonths: number;
  /** `YYYYMM` of the last instalment. */
  originalEnd: number | null;
  actualEnd: number | null;
  /** Interest of the untouched loan less what is really paid. Negative when the changes cost more. */
  interestSaved: number;
  /** Months that carry a prepayment. */
  prepaymentCount: number;
  /** Extra principal advanced after the loan began. */
  disbursed: number;
  /** Still owed when the schedule stops, because the EMI does not cover the interest. */
  unpaidBalance: number;
};

const describeFigure = (
  rows: AmortisationRow[],
  key: "emi" | "interestRate",
  original: number,
  isSame: (a: number, b: number) => boolean,
): ChangedFigure => {
  const last = rows[rows.length - 1];

  if (!last || rows.every((row) => isSame(row[key], original))) {
    return { original, current: original, since: null };
  }

  const current = last[key];
  let first = rows.length - 1;
  while (first > 0 && rows[first - 1][key] === current) {
    first -= 1;
  }
  return { original, current, since: rows[first].year };
};

const lastMonth = (rows: AmortisationRow[]): number | null =>
  rows[rows.length - 1]?.year ?? null;

/**
 * Compares a schedule with the same loan left alone: no prepayments and no edited months.
 * Reads both schedules as they are and works out nothing about the loan itself.
 */
export const describeLoanChanges = (
  schedule: AmortisationSchedule,
  untouched: AmortisationSchedule,
): LoanChanges => {
  const rows = schedule.monthlyRows;

  return {
    // Rows carry whole rupees, so an EMI less than one apart is the one the loan began with.
    emi: describeFigure(
      rows,
      "emi",
      untouched.baseEmi,
      (a, b) => Math.abs(a - b) < 1,
    ),
    rate: describeFigure(
      rows,
      "interestRate",
      untouched.monthlyRows[0]?.interestRate ?? 0,
      (a, b) => a === b,
    ),
    originalMonths: untouched.monthlyRows.length,
    actualMonths: rows.length,
    originalEnd: lastMonth(untouched.monthlyRows),
    actualEnd: lastMonth(rows),
    interestSaved: untouched.totals.interestPaid - schedule.totals.interestPaid,
    prepaymentCount: rows.filter((row) => row.prepayments > 0).length,
    disbursed: rows.reduce((sum, row) => sum + row.disbursements, 0),
    unpaidBalance: schedule.unpaidBalance,
  };
};
