import { sipValue } from "./returns";

/**
 * Government savings and retirement schemes (India): PPF, Sukanya Samriddhi, EPF and NPS.
 *
 * Each follows the scheme's published crediting rule, simplified the way every public
 * calculator simplifies it: the rate is held constant for the whole period (in reality it
 * is reset every quarter) and deposits are made on the day that earns the most interest.
 */

export type SchemeRow = {
  year: number;
  /** Paid in during this year. */
  deposited: number;
  /** Interest credited for this year. */
  interest: number;
  /** Balance at the end of the year. */
  balance: number;
  /** Paid in so far, in total. */
  invested: number;
};

export type SchemeResult = {
  rows: SchemeRow[];
  invested: number;
  interest: number;
  maturity: number;
};

const EMPTY: SchemeResult = { rows: [], invested: 0, interest: 0, maturity: 0 };

/**
 * A yearly deposit made at the start of each year, compounded once a year. Deposits stop
 * after `depositYears`; the balance keeps compounding until `totalYears`.
 */
const yearlyCompounding = (
  yearlyDeposit: number,
  rate: number,
  depositYears: number,
  totalYears: number,
): SchemeResult => {
  if (!(yearlyDeposit > 0) || !(totalYears > 0) || !Number.isFinite(rate)) return EMPTY;
  let balance = 0;
  let invested = 0;
  const rows: SchemeRow[] = [];
  for (let year = 1; year <= totalYears; year += 1) {
    const deposited = year <= depositYears ? yearlyDeposit : 0;
    balance += deposited;
    invested += deposited;
    const interest = balance * (rate / 100);
    balance += interest;
    rows.push({
      year,
      deposited,
      interest: Math.round(interest),
      balance: Math.round(balance),
      invested,
    });
  }
  const maturity = Math.round(balance);
  return { rows, invested, interest: maturity - invested, maturity };
};

/* ------------------------------------------------------------------ */
/* PPF                                                                 */
/* ------------------------------------------------------------------ */

export const PPF_MIN_DEPOSIT = 500;
export const PPF_MAX_DEPOSIT = 150000;
export const PPF_LOCK_IN_YEARS = 15;

/**
 * Public Provident Fund: deposits before the 5th of April earn the full year's interest,
 * compounded annually. Runs 15 years and can be extended in blocks of 5 years with
 * contributions, which is what `years` beyond 15 models.
 */
export const ppfMaturity = ({
  yearlyDeposit,
  rate,
  years = PPF_LOCK_IN_YEARS,
}: {
  yearlyDeposit: number;
  rate: number;
  years?: number;
}): SchemeResult => {
  const total = Math.max(PPF_LOCK_IN_YEARS, Math.round(years));
  return yearlyCompounding(yearlyDeposit, rate, total, total);
};

/* ------------------------------------------------------------------ */
/* Sukanya Samriddhi Yojana                                            */
/* ------------------------------------------------------------------ */

export const SSY_DEPOSIT_YEARS = 15;
export const SSY_MATURITY_YEARS = 21;
export const SSY_MIN_DEPOSIT = 250;
export const SSY_MAX_DEPOSIT = 150000;

/** Deposits for the first 15 years; the account matures 21 years after it is opened. */
export const ssyMaturity = ({
  yearlyDeposit,
  rate,
}: {
  yearlyDeposit: number;
  rate: number;
}): SchemeResult =>
  yearlyCompounding(yearlyDeposit, rate, SSY_DEPOSIT_YEARS, SSY_MATURITY_YEARS);

/* ------------------------------------------------------------------ */
/* EPF                                                                 */
/* ------------------------------------------------------------------ */

export type EpfInput = {
  /** Monthly basic salary plus dearness allowance, today. */
  monthlyBasic: number;
  currentAge: number;
  retirementAge: number;
  /** Employee share, percent of basic. Statutory 12. */
  employeePercent?: number;
  /** Employer share that goes to EPF (the rest goes to EPS), percent of basic. Statutory 3.67. */
  employerPercent?: number;
  /** Yearly salary increase, percent. */
  salaryGrowth: number;
  /** EPF interest rate, percent a year. */
  rate: number;
  /** Balance already in the account. */
  currentBalance?: number;
};

export type EpfResult = SchemeResult & {
  employeeTotal: number;
  employerTotal: number;
};

/**
 * Interest accrues every month on the running balance at `rate / 12` and is credited once
 * a year, which is how the EPFO computes it. The salary rises once a year.
 */
export const epfMaturity = ({
  monthlyBasic,
  currentAge,
  retirementAge,
  employeePercent = 12,
  employerPercent = 3.67,
  salaryGrowth,
  rate,
  currentBalance = 0,
}: EpfInput): EpfResult => {
  const years = Math.round(retirementAge - currentAge);
  if (!(monthlyBasic > 0) || !(years > 0) || !Number.isFinite(rate)) {
    return { ...EMPTY, employeeTotal: 0, employerTotal: 0 };
  }
  const monthlyRate = rate / 12 / 100;
  let balance = currentBalance;
  let salary = monthlyBasic;
  let employeeTotal = 0;
  let employerTotal = 0;
  const rows: SchemeRow[] = [];

  for (let year = 1; year <= years; year += 1) {
    let interest = 0;
    let deposited = 0;
    for (let month = 1; month <= 12; month += 1) {
      const employee = (salary * employeePercent) / 100;
      const employer = (salary * employerPercent) / 100;
      employeeTotal += employee;
      employerTotal += employer;
      deposited += employee + employer;
      balance += employee + employer;
      interest += balance * monthlyRate;
    }
    balance += interest;
    rows.push({
      year,
      deposited: Math.round(deposited),
      interest: Math.round(interest),
      balance: Math.round(balance),
      invested: Math.round(currentBalance + employeeTotal + employerTotal),
    });
    salary *= 1 + salaryGrowth / 100;
  }

  const maturity = Math.round(balance);
  const invested = Math.round(currentBalance + employeeTotal + employerTotal);
  return {
    rows,
    invested,
    interest: maturity - invested,
    maturity,
    employeeTotal: Math.round(employeeTotal),
    employerTotal: Math.round(employerTotal),
  };
};

/* ------------------------------------------------------------------ */
/* NPS                                                                 */
/* ------------------------------------------------------------------ */

/** The lowest annuity share the calculator accepts. The binding minimum depends on the account type. */
export const NPS_MIN_ANNUITY_PERCENT = 20;
export const NPS_RETIREMENT_AGE = 60;

export type NpsInput = {
  monthlyContribution: number;
  currentAge: number;
  retirementAge?: number;
  /** Expected return on the NPS portfolio, percent a year. */
  rate: number;
  /** Yearly rise in the contribution, percent. */
  stepUpPercent?: number;
  /** Share of the corpus used to buy an annuity, percent. */
  annuityPercent: number;
  /** Annuity rate the insurer pays, percent a year. */
  annuityRate: number;
};

export type NpsResult = {
  invested: number;
  corpus: number;
  gain: number;
  lumpsum: number;
  annuityCorpus: number;
  monthlyPension: number;
  years: number;
};

/** The corpus grows like a SIP (same maths as the SIP calculator), then is split at 60. */
export const npsMaturity = ({
  monthlyContribution,
  currentAge,
  retirementAge = NPS_RETIREMENT_AGE,
  rate,
  stepUpPercent = 0,
  annuityPercent,
  annuityRate,
}: NpsInput): NpsResult | null => {
  const years = Math.round(retirementAge - currentAge);
  if (!(monthlyContribution > 0) || !(years > 0) || !Number.isFinite(rate)) return null;

  const tenure = { years, months: 0, days: 0 };
  const corpus = sipValue({ monthlyAmount: monthlyContribution, rate, tenure, stepUpPercent });

  let invested = 0;
  let instalment = monthlyContribution;
  for (let year = 1; year <= years; year += 1) {
    invested += instalment * 12;
    instalment *= 1 + stepUpPercent / 100;
  }

  const share = Math.min(100, Math.max(NPS_MIN_ANNUITY_PERCENT, annuityPercent)) / 100;
  const annuityCorpus = corpus * share;
  return {
    invested: Math.round(invested),
    corpus,
    gain: corpus - Math.round(invested),
    lumpsum: Math.round(corpus - annuityCorpus),
    annuityCorpus: Math.round(annuityCorpus),
    monthlyPension: Math.round((annuityCorpus * annuityRate) / 100 / 12),
    years,
  };
};
