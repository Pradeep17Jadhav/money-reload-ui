import { sipValue } from "./returns";

/**
 * Planning maths: growing money towards a goal, drawing it down, and the effect of time
 * and inflation on it.
 *
 * Pure functions with no React or browser dependency. Rates are annual percentages; amounts
 * are in whatever whole currency unit the caller works in. Monthly flows use the same
 * effective monthly rate as `sipValue`, so a goal planner and the SIP calculator agree
 * to the rupee on what an instalment grows to.
 */

/** The effective monthly rate that compounds to the given annual percentage. */
export const effectiveMonthlyRate = (annualPercent: number): number =>
  Math.pow(1 + annualPercent / 100, 1 / 12) - 1;

const isUsable = (...values: number[]) =>
  values.every((value) => Number.isFinite(value));

/* ------------------------------------------------------------------ */
/* Compound and simple interest                                        */
/* ------------------------------------------------------------------ */

export type InterestInput = {
  principal: number;
  /** Annual percentage. */
  rate: number;
  years: number;
  /** Compoundings per year: 1, 2, 4, 12 or 365. Ignored for simple interest. */
  compoundingsPerYear?: number;
};

export type InterestRow = {
  year: number;
  value: number;
  interest: number;
};

/** `A = P(1 + r/k)^(kt)`, with the balance at the end of every year. */
export const compoundInterest = ({
  principal,
  rate,
  years,
  compoundingsPerYear = 1,
}: InterestInput) => {
  if (!isUsable(principal, rate, years) || principal <= 0 || years <= 0) {
    return { maturity: 0, interest: 0, rows: [] as InterestRow[] };
  }
  const k = Math.max(1, compoundingsPerYear);
  const valueAt = (t: number) => principal * Math.pow(1 + rate / 100 / k, k * t);
  const rows: InterestRow[] = [];
  for (let year = 1; year <= Math.ceil(years); year += 1) {
    const value = valueAt(Math.min(year, years));
    rows.push({ year, value: Math.round(value), interest: Math.round(value - principal) });
  }
  const maturity = Math.round(valueAt(years));
  return { maturity, interest: maturity - principal, rows };
};

/** `I = P·r·t`: interest on the original principal only. */
export const simpleInterest = ({ principal, rate, years }: InterestInput) => {
  if (!isUsable(principal, rate, years) || principal <= 0 || years <= 0) {
    return { maturity: 0, interest: 0, rows: [] as InterestRow[] };
  }
  const perYear = (principal * rate) / 100;
  const rows: InterestRow[] = [];
  for (let year = 1; year <= Math.ceil(years); year += 1) {
    const interest = Math.round(perYear * Math.min(year, years));
    rows.push({ year, value: principal + interest, interest });
  }
  const interest = Math.round(perYear * years);
  return { maturity: principal + interest, interest, rows };
};

/* ------------------------------------------------------------------ */
/* CAGR and inflation                                                  */
/* ------------------------------------------------------------------ */

/** Compound annual growth rate, as a percentage. `null` when it cannot be defined. */
export const cagr = (start: number, end: number, years: number): number | null => {
  if (!(start > 0) || !(end > 0) || !(years > 0)) return null;
  return (Math.pow(end / start, 1 / years) - 1) * 100;
};

/** What a cost today will be after `years` of inflation at `rate` percent a year. */
export const futureCost = (amount: number, rate: number, years: number): number =>
  amount * Math.pow(1 + rate / 100, years);

/** What an amount `years` from now is worth in today's money. */
export const presentValue = (amount: number, rate: number, years: number): number =>
  amount / Math.pow(1 + rate / 100, years);

export type InflationRow = { year: number; cost: number; purchasingPower: number };

/** Year-by-year: the rising cost of today's amount, and the falling worth of a fixed one. */
export const inflationSchedule = (
  amount: number,
  rate: number,
  years: number,
): InflationRow[] => {
  if (!(amount > 0) || !(years > 0) || !Number.isFinite(rate)) return [];
  const rows: InflationRow[] = [];
  for (let year = 1; year <= Math.ceil(years); year += 1) {
    const t = Math.min(year, years);
    rows.push({
      year,
      cost: Math.round(futureCost(amount, rate, t)),
      purchasingPower: Math.round(presentValue(amount, rate, t)),
    });
  }
  return rows;
};

/* ------------------------------------------------------------------ */
/* Goal planning                                                       */
/* ------------------------------------------------------------------ */

/**
 * The monthly SIP that reaches `target` in `months`, after what `currentSavings` grows to.
 * Uses `sipValue` itself (a one-rupee SIP scaled up), so the answer, fed back into the
 * SIP calculator, lands exactly on the target.
 */
export const requiredMonthlySip = ({
  target,
  rate,
  months,
  currentSavings = 0,
}: {
  target: number;
  rate: number;
  months: number;
  currentSavings?: number;
}): number => {
  if (!(target > 0) || !(months > 0) || !Number.isFinite(rate)) return 0;
  const tenure = { years: Math.floor(months / 12), months: months % 12, days: 0 };
  const savingsGrown = currentSavings * Math.pow(1 + effectiveMonthlyRate(rate), months);
  const gap = target - savingsGrown;
  if (gap <= 0) return 0;
  const perRupee = sipValue({ monthlyAmount: 1000, rate, tenure }) / 1000;
  return perRupee > 0 ? gap / perRupee : 0;
};

/** The one-time amount to invest today to reach `target` in `years`. */
export const requiredLumpsum = (target: number, rate: number, years: number): number =>
  target > 0 && years >= 0 ? presentValue(target, rate, years) : 0;

export type GoalPlanInput = {
  /** What the goal costs in today's money. */
  goalToday: number;
  years: number;
  /** Expected inflation of the goal's cost, annual percent. */
  inflation: number;
  /** Expected return on the money set aside, annual percent. */
  rate: number;
  /** Already saved towards it. */
  currentSavings?: number;
};

export type GoalPlan = {
  /** The goal's cost on the day it is due. */
  futureGoal: number;
  monthlySip: number;
  lumpsumToday: number;
  /** What `currentSavings` grows to by the due date. */
  savingsGrown: number;
  totalSipInvested: number;
};

export const goalPlan = ({
  goalToday,
  years,
  inflation,
  rate,
  currentSavings = 0,
}: GoalPlanInput): GoalPlan | null => {
  if (!(goalToday > 0) || !(years > 0) || !isUsable(inflation, rate)) return null;
  const months = Math.round(years * 12);
  const futureGoal = futureCost(goalToday, inflation, years);
  const savingsGrown = currentSavings * Math.pow(1 + rate / 100, years);
  const monthlySip = requiredMonthlySip({ target: futureGoal, rate, months, currentSavings });
  const lumpsumToday = Math.max(0, requiredLumpsum(futureGoal, rate, years) - currentSavings);
  return {
    futureGoal,
    monthlySip,
    lumpsumToday,
    savingsGrown,
    totalSipInvested: monthlySip * months,
  };
};

/* ------------------------------------------------------------------ */
/* Retirement                                                          */
/* ------------------------------------------------------------------ */

export type RetirementInput = {
  currentAge: number;
  retirementAge: number;
  lifeExpectancy: number;
  /** Today's monthly household expenses. */
  monthlyExpenses: number;
  inflation: number;
  /** Return earned while still saving. */
  preRetirementReturn: number;
  /** Return earned on the corpus while living off it. */
  postRetirementReturn: number;
  currentSavings?: number;
};

export type RetirementPlan = {
  yearsToRetire: number;
  yearsInRetirement: number;
  /** Monthly expenses on the first day of retirement. */
  monthlyExpenseAtRetirement: number;
  /** The corpus that pays rising expenses until life expectancy. */
  corpusNeeded: number;
  savingsGrown: number;
  monthlySip: number;
};

/**
 * The corpus is the present value, at retirement, of a monthly expense that keeps rising
 * with inflation and is paid at the start of each month until life expectancy, with the
 * corpus earning `postRetirementReturn` meanwhile (a growing annuity due).
 */
export const retirementPlan = (input: RetirementInput): RetirementPlan | null => {
  const {
    currentAge,
    retirementAge,
    lifeExpectancy,
    monthlyExpenses,
    inflation,
    preRetirementReturn,
    postRetirementReturn,
    currentSavings = 0,
  } = input;
  if (
    !(monthlyExpenses > 0) ||
    !(retirementAge > currentAge) ||
    !(lifeExpectancy > retirementAge) ||
    !isUsable(inflation, preRetirementReturn, postRetirementReturn)
  ) {
    return null;
  }

  const yearsToRetire = retirementAge - currentAge;
  const yearsInRetirement = lifeExpectancy - retirementAge;
  const monthlyExpenseAtRetirement = futureCost(monthlyExpenses, inflation, yearsToRetire);

  const r = effectiveMonthlyRate(postRetirementReturn);
  const g = effectiveMonthlyRate(inflation);
  const n = Math.round(yearsInRetirement * 12);
  let corpusNeeded: number;
  if (Math.abs(r - g) < 1e-12) {
    corpusNeeded = monthlyExpenseAtRetirement * n;
  } else {
    const ratio = (1 + g) / (1 + r);
    corpusNeeded =
      monthlyExpenseAtRetirement * ((1 - Math.pow(ratio, n)) / (1 - ratio));
  }

  const savingsGrown = currentSavings * Math.pow(1 + preRetirementReturn / 100, yearsToRetire);
  const monthlySip = requiredMonthlySip({
    target: corpusNeeded,
    rate: preRetirementReturn,
    months: Math.round(yearsToRetire * 12),
    currentSavings,
  });

  return {
    yearsToRetire,
    yearsInRetirement,
    monthlyExpenseAtRetirement,
    corpusNeeded,
    savingsGrown,
    monthlySip,
  };
};

/* ------------------------------------------------------------------ */
/* Systematic withdrawal plan                                          */
/* ------------------------------------------------------------------ */

export type SwpInput = {
  corpus: number;
  monthlyWithdrawal: number;
  /** Annual return on what stays invested. */
  rate: number;
  years: number;
  /** Rise in the withdrawal at every anniversary, percent. */
  stepUpPercent?: number;
};

export type SwpRow = {
  year: number;
  withdrawn: number;
  /** Returns earned during the year. */
  earned: number;
  /** Balance at the end of the year. */
  balance: number;
};

export type SwpResult = {
  rows: SwpRow[];
  totalWithdrawn: number;
  totalEarned: number;
  finalBalance: number;
  /** Months until the money ran out, or `null` if it lasts the whole period. */
  monthsLasted: number | null;
};

/** Withdraw at the start of each month; the rest earns the effective monthly rate. */
export const swpSchedule = ({
  corpus,
  monthlyWithdrawal,
  rate,
  years,
  stepUpPercent = 0,
}: SwpInput): SwpResult => {
  const empty: SwpResult = {
    rows: [],
    totalWithdrawn: 0,
    totalEarned: 0,
    finalBalance: 0,
    monthsLasted: null,
  };
  if (!(corpus > 0) || !(monthlyWithdrawal > 0) || !(years > 0) || !Number.isFinite(rate)) {
    return empty;
  }

  const r = effectiveMonthlyRate(rate);
  const totalMonths = Math.round(years * 12);
  let balance = corpus;
  let withdrawal = monthlyWithdrawal;
  let totalWithdrawn = 0;
  let totalEarned = 0;
  let monthsLasted: number | null = null;
  const rows: SwpRow[] = [];
  let yearWithdrawn = 0;
  let yearEarned = 0;

  for (let month = 1; month <= totalMonths; month += 1) {
    if (balance > 0) {
      const take = Math.min(withdrawal, balance);
      balance -= take;
      yearWithdrawn += take;
      totalWithdrawn += take;
      const earned = balance * r;
      balance += earned;
      yearEarned += earned;
      totalEarned += earned;
      if (balance <= 0.5 && monthsLasted === null) {
        monthsLasted = month;
        balance = 0;
      }
    }
    if (month % 12 === 0 || month === totalMonths) {
      rows.push({
        year: Math.ceil(month / 12),
        withdrawn: Math.round(yearWithdrawn),
        earned: Math.round(yearEarned),
        balance: Math.round(balance),
      });
      yearWithdrawn = 0;
      yearEarned = 0;
    }
    if (month % 12 === 0) withdrawal *= 1 + stepUpPercent / 100;
  }

  return {
    rows,
    totalWithdrawn: Math.round(totalWithdrawn),
    totalEarned: Math.round(totalEarned),
    finalBalance: Math.round(balance),
    monthsLasted,
  };
};
