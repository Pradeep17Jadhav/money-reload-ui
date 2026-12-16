import type { Tenure } from "@/types/ConfigTypes";
import {
  fixedDepositValue,
  monthsIn,
  recurringDepositValue,
  sipValue,
} from "./returns";

/**
 * Year-by-year growth of the four returns calculators.
 *
 * Each row is the instrument valued at the end of that year by the *same* function the
 * calculator uses for its headline figure, run for a shorter tenure. So the last row is,
 * by construction, exactly the maturity value the calculator quotes; the table and the
 * headline can never disagree.
 */
export type GrowthKind = "sip" | "lumpsum" | "fd" | "rd";

export type GrowthInput = {
  kind: GrowthKind;
  /** Monthly instalment for SIP and RD; the one-time amount for lumpsum and FD. */
  amount: number;
  /** An opening amount held alongside the instalments (SIP and RD only). */
  initialAmount?: number;
  /** Annual percentage. */
  rate: number;
  tenure: Tenure;
  /** SIP only: the annual rise in the instalment, as a percentage. */
  stepUpPercent?: number;
};

export type GrowthRow = {
  /** 1-based; the last row may be a part year, see `months`. */
  year: number;
  /** Months elapsed at the end of this row. */
  months: number;
  invested: number;
  value: number;
  gain: number;
};

const COMPOUNDINGS: Record<Exclude<GrowthKind, "sip">, number> = {
  // As the calculators quote them: FD and RD quarterly, lumpsum monthly.
  fd: 4,
  rd: 4,
  lumpsum: 12,
};

const tenureOf = (months: number, full: Tenure, isLast: boolean): Tenure =>
  isLast
    ? full
    : { years: Math.floor(months / 12), months: months % 12, days: 0 };

/** Everything paid in by month `months`, step-ups included. */
const investedBy = (input: GrowthInput, months: number): number => {
  const initial = input.initialAmount ?? 0;

  if (input.kind === "fd" || input.kind === "lumpsum") {
    return input.amount;
  }

  if (input.kind === "sip" && (input.stepUpPercent ?? 0) > 0) {
    let total = initial;
    let instalment = input.amount;
    for (let month = 1; month <= Math.ceil(months); month += 1) {
      total += instalment * Math.min(1, months - (month - 1));
      if (month % 12 === 0) instalment *= 1 + (input.stepUpPercent ?? 0) / 100;
    }
    return total;
  }

  return initial + input.amount * months;
};

const valueAt = (input: GrowthInput, tenure: Tenure): number => {
  switch (input.kind) {
    case "sip":
      return sipValue({
        monthlyAmount: input.amount,
        initialAmount: input.initialAmount ?? 0,
        rate: input.rate,
        tenure,
        stepUpPercent: input.stepUpPercent ?? 0,
      });
    case "rd":
      return recurringDepositValue({
        monthlyAmount: input.amount,
        initialAmount: input.initialAmount ?? 0,
        rate: input.rate,
        tenure,
        compoundingsPerYear: COMPOUNDINGS.rd,
      });
    default:
      return fixedDepositValue({
        amount: input.amount,
        rate: input.rate,
        tenure,
        compoundingsPerYear: COMPOUNDINGS[input.kind],
      });
  }
};

/** One row per year (plus a final part year when the tenure has spare months or days). */
export const growthSchedule = (input: GrowthInput): GrowthRow[] => {
  const totalMonths = monthsIn(input.tenure);
  if (
    !(totalMonths > 0) ||
    !(input.amount > 0) ||
    !Number.isFinite(input.rate)
  ) {
    return [];
  }

  const ends: number[] = [];
  for (let months = 12; months < totalMonths; months += 12) ends.push(months);
  ends.push(totalMonths);

  return ends.map((months, index) => {
    const isLast = index === ends.length - 1;
    const value = valueAt(input, tenureOf(months, input.tenure, isLast));
    const invested = Math.round(investedBy(input, months));
    return {
      year: index + 1,
      months,
      invested,
      value,
      gain: value - invested,
    };
  });
};
