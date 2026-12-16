/**
 * Loan maths shared by every loan surface: the public calculators, the saved-calculation
 * restore, the loan records and the linked expenses.
 *
 * Pure functions only. Amounts are in whatever unit the caller works in (the calculators
 * use whole currency units, the records use paise); rates are annual percentages.
 */

/** Which of the three linked loan figures the calculator works out from the other two. */
export type LoanSolveFor = "emi" | "tenure" | "rate";

/** Annual percentage to the monthly fraction the reducing-balance formula uses. */
export const monthlyRateOf = (annualRate: number): number =>
  annualRate / 12 / 100;

/** The standard reducing-balance instalment for a fresh loan. */
export const calculateEmi = (
  loanAmount: number,
  annualRate: number,
  tenureMonths: number,
): number => {
  if (tenureMonths <= 0 || loanAmount <= 0) {
    return 0;
  }

  const monthlyRate = monthlyRateOf(annualRate);

  if (monthlyRate === 0) {
    return loanAmount / tenureMonths;
  }

  return (
    (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
    (Math.pow(1 + monthlyRate, tenureMonths) - 1)
  );
};

/** The first month's interest: the smallest EMI that still repays any principal at all. */
export const minimumViableEmi = (
  loanAmount: number,
  annualRate: number,
): number => Math.max(0, loanAmount * monthlyRateOf(annualRate));

export type SolveResult =
  | { ok: true; value: number }
  | { ok: false; reason: "invalid_input" | "emi_too_low" | "emi_too_high" };

/**
 * How many months an EMI takes to repay a loan, as an exact (fractional) count.
 *
 * `n = −ln(1 − P·r / E) / ln(1 + r)`. A fractional answer means the final instalment is
 * smaller than the rest; callers that need whole months round it **up**.
 */
export const solveTenureMonths = (
  loanAmount: number,
  annualRate: number,
  emi: number,
): SolveResult => {
  if (
    !(loanAmount > 0) ||
    !(emi > 0) ||
    !(annualRate >= 0) ||
    !Number.isFinite(annualRate)
  ) {
    return { ok: false, reason: "invalid_input" };
  }

  const monthlyRate = monthlyRateOf(annualRate);

  if (monthlyRate === 0) {
    return { ok: true, value: loanAmount / emi };
  }

  // An EMI at or below the first month's interest never reduces the balance.
  if (emi <= loanAmount * monthlyRate) {
    return { ok: false, reason: "emi_too_low" };
  }

  const months =
    -Math.log(1 - (loanAmount * monthlyRate) / emi) / Math.log(1 + monthlyRate);

  return Number.isFinite(months) && months > 0
    ? { ok: true, value: months }
    : { ok: false, reason: "invalid_input" };
};

/** Highest annual rate the rate solver searches up to, in percent. */
export const MAX_SOLVED_RATE = 100;

/**
 * The annual rate at which an EMI repays a loan over a tenure.
 *
 * There is no closed form, but the EMI rises monotonically with the rate, so a bisection
 * converges reliably: 60 halvings of a 0–100% bracket resolve far below a basis point.
 */
export const solveAnnualRate = (
  loanAmount: number,
  emi: number,
  tenureMonths: number,
  maxRate: number = MAX_SOLVED_RATE,
): SolveResult => {
  if (!(loanAmount > 0) || !(emi > 0) || !(tenureMonths > 0)) {
    return { ok: false, reason: "invalid_input" };
  }

  const zeroRateEmi = loanAmount / tenureMonths;

  // Repaying less than was borrowed would need a negative rate.
  if (emi < zeroRateEmi - 1e-9) {
    return { ok: false, reason: "emi_too_low" };
  }
  if (Math.abs(emi - zeroRateEmi) < 1e-9) {
    return { ok: true, value: 0 };
  }
  if (emi > calculateEmi(loanAmount, maxRate, tenureMonths)) {
    return { ok: false, reason: "emi_too_high" };
  }

  let low = 0;
  let high = maxRate;

  for (let iteration = 0; iteration < 60; iteration += 1) {
    const mid = (low + high) / 2;

    if (calculateEmi(loanAmount, mid, tenureMonths) < emi) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return { ok: true, value: (low + high) / 2 };
};

export type LoanSummary = {
  emi: number;
  totalPayment: number;
  totalInterest: number;
  /** Total repayment as a multiple of the amount borrowed. */
  timesPaid: number;
};

/** The closed-form totals of a loan repaid on schedule, with no prepayments. */
export const summariseLoan = (
  loanAmount: number,
  annualRate: number,
  tenureMonths: number,
): LoanSummary => {
  const emi = calculateEmi(loanAmount, annualRate, tenureMonths);
  const totalPayment = emi * tenureMonths;

  return {
    emi,
    totalPayment,
    totalInterest: totalPayment - loanAmount,
    timesPaid: loanAmount > 0 ? totalPayment / loanAmount : 0,
  };
};

/** `{ years, months }` from a whole number of months. */
export const splitMonths = (
  totalMonths: number,
): { years: number; months: number } => {
  const whole = Math.max(0, Math.round(totalMonths));
  return { years: Math.floor(whole / 12), months: whole % 12 };
};

/** Months in a `{ years, months }` tenure. */
export const joinMonths = (tenure: { years: number; months: number }): number =>
  tenure.years * 12 + tenure.months;

/** "12 yrs 3 mos", "8 mos", "1 yr" — a tenure the way people say it. */
export const formatTenure = (totalMonths: number): string => {
  const { years, months } = splitMonths(totalMonths);
  const parts: string[] = [];

  if (years) {
    parts.push(`${years} ${years === 1 ? "yr" : "yrs"}`);
  }
  if (months || !years) {
    parts.push(`${months} ${months === 1 ? "mo" : "mos"}`);
  }

  return parts.join(" ");
};
