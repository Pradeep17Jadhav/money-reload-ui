import { toPaise } from "@/components/Common/LoanCalculator/helpers/calculationPayload";
import { buildSchedule } from "@/components/Loans/helpers/loanProjection";
import { buildAmortisation } from "@/sdk/finance/amortisation";
import { describeLoanChanges } from "@/sdk/finance/loanChanges";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";

/*
 * What a saved loan changed from its original terms, read off the same schedule the calculator
 * draws. Every figure here comes from the helpers the calculator already uses (`buildSchedule`,
 * `buildAmortisation`, `describeLoanChanges`), so the summary cannot disagree with the table.
 *
 * Money is integer paise, as everywhere on the loans screen. Rates are percentages. Months are
 * `YYYY-MM` strings, which is the form the calculation itself stores.
 */

export type RateChange = {
  /** `YYYY-MM` the new rate applies from. */
  month: string;
  /** Annual percentage before the change. */
  from: number;
  /** Annual percentage from `month` on. */
  to: number;
};

export type EmiChange = {
  month: string;
  /** Instalment before the change, in paise. */
  from: number;
  /** Instalment from `month` on, in paise. */
  to: number;
};

export type LoanChangeSummary = {
  /** False when nothing about the loan moved from its original terms. */
  hasChanges: boolean;
  rateChanges: RateChange[];
  emiChanges: EmiChange[];
  prepayments: {
    /** Months that carry a prepayment. */
    count: number;
    /** Everything prepaid, in paise. */
    total: number;
  };
  /** Extra principal advanced after the loan began, in paise. */
  disbursed: number;
  /**
   * Interest of the loan left alone less the interest really paid, in paise. Negative when the
   * changes cost more interest than the original terms would have.
   */
  interestSaved: number;
  tenure: {
    originalMonths: number;
    actualMonths: number;
  };
  /** The last instalment month, `YYYY-MM`, on the original terms and as it now runs. */
  lastInstalment: {
    original: string | null;
    actual: string | null;
  };
};

/** `YYYYMM` from a schedule row, as `YYYY-MM`. */
const monthText = (yearMonth: number | null): string | null => {
  if (yearMonth === null) {
    return null;
  }

  const year = Math.floor(yearMonth / 100);
  const month = yearMonth % 100;

  return `${year}-${String(month).padStart(2, "0")}`;
};

/**
 * Summarises the changes of one saved calculation, or `null` when the scenario cannot be scheduled.
 *
 * A rate or EMI change is listed only when it moves the figure: a change that restates the rate
 * already in force is not news, and reporting it would make a loan look altered when it is not.
 */
export const summariseLoanChanges = (
  calculation: SavedLoanCalculation,
): LoanChangeSummary | null => {
  const built = buildSchedule(calculation);

  if (built === null) {
    return null;
  }

  const { draft, schedule } = built;
  const tenureMonths = draft.tenure.years * 12 + draft.tenure.months;

  // The loan left alone: its terms with no prepayment and no edited month, as the calculator
  // compares against when it describes its own changes.
  const untouched = buildAmortisation({
    loanAmount: draft.loanAmount,
    rateOfInterest: Number(draft.roi) || 0,
    tenureMonths,
    baseDate: draft.startMonth,
    prepaymentsByMonth: {},
    overrides: {},
  });

  const changes = describeLoanChanges(schedule, untouched);
  const monthOf = (monthIndex: number) =>
    draft.startMonth.add(monthIndex, "month").format("YYYY-MM");

  const rateChanges: RateChange[] = [];
  const emiChanges: EmiChange[] = [];

  // Standing instructions, read in month order: each change holds until the next one names it.
  let rate = Number(draft.roi) || 0;
  let emi = untouched.baseEmi;

  const monthIndexes = Object.keys(draft.overrides)
    .map(Number)
    .sort((a, b) => a - b);

  for (const monthIndex of monthIndexes) {
    const change = draft.overrides[monthIndex];

    if (!change) {
      continue;
    }

    if (change.roi !== undefined) {
      if (change.roi !== rate) {
        rateChanges.push({ month: monthOf(monthIndex), from: rate, to: change.roi });
      }
      rate = change.roi;
    }

    if (change.emi !== undefined) {
      // Rows carry whole rupees, so an instalment less than a rupee away is the same instalment.
      if (Math.abs(change.emi - emi) >= 1) {
        emiChanges.push({
          month: monthOf(monthIndex),
          from: toPaise(emi),
          to: toPaise(change.emi),
        });
      }
      emi = change.emi;
    }
  }

  const prepaymentTotal = toPaise(schedule.totals.totalPrepayments);
  const disbursed = toPaise(changes.disbursed);

  return {
    hasChanges:
      rateChanges.length > 0 ||
      emiChanges.length > 0 ||
      changes.prepaymentCount > 0 ||
      disbursed > 0,
    rateChanges,
    emiChanges,
    prepayments: {
      count: changes.prepaymentCount,
      total: prepaymentTotal,
    },
    disbursed,
    interestSaved: toPaise(changes.interestSaved),
    tenure: {
      originalMonths: changes.originalMonths,
      actualMonths: changes.actualMonths,
    },
    lastInstalment: {
      original: monthText(changes.originalEnd),
      actual: monthText(changes.actualEnd),
    },
  };
};

export type OutstandingBalanceSeries = {
  /** The first day of each month, from the earliest schedule to the latest. */
  months: Date[];
  /** Balance still owed across all the loans at the end of each month, in paise. */
  balances: number[];
};

/**
 * Total balance owed across several loans, month by month.
 *
 * A loan contributes nothing before its first instalment and nothing after its last, so a loan
 * that has been repaid is not drawn as a flat line at zero for the rest of the chart.
 */
export const outstandingBalanceSeries = (
  calculations: SavedLoanCalculation[],
): OutstandingBalanceSeries => {
  const owedByMonth = new Map<number, number>();

  for (const calculation of calculations) {
    const built = buildSchedule(calculation);

    if (built === null) {
      continue;
    }

    for (const row of built.monthlyRows) {
      owedByMonth.set(row.year, (owedByMonth.get(row.year) ?? 0) + toPaise(row.balance));
    }
  }

  const keys = [...owedByMonth.keys()].sort((a, b) => a - b);

  if (keys.length === 0) {
    return { months: [], balances: [] };
  }

  const months: Date[] = [];
  const balances: number[] = [];
  const last = keys[keys.length - 1] ?? 0;
  let year = Math.floor((keys[0] ?? 0) / 100);
  let month = (keys[0] ?? 0) % 100;

  // Every month from the first to the last, so a month in which a loan has no row still counts
  // as a point on the line rather than a gap.
  while (year * 100 + month <= last) {
    const key = year * 100 + month;
    months.push(new Date(year, month - 1, 1));
    balances.push(owedByMonth.get(key) ?? 0);

    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }

  return { months, balances };
};

/**
 * What the loans pay over their whole life, split into principal and interest, in paise.
 *
 * Principal includes the prepayments: both go to the balance, and a reader asking how much of
 * the money went to interest is asking about the rest.
 */
export const principalAndInterest = (
  calculations: SavedLoanCalculation[],
): { principal: number; interest: number } => {
  let principal = 0;
  let interest = 0;

  for (const calculation of calculations) {
    const built = buildSchedule(calculation);

    if (built === null) {
      continue;
    }

    const { totals } = built.schedule;

    principal += toPaise(totals.principalPaid + totals.totalPrepayments);
    interest += toPaise(totals.interestPaid);
  }

  return { principal, interest };
};
