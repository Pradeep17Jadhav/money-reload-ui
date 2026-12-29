/**
 * Long-horizon planning maths: government savings schemes (PPF, SSY, EPF, NPS), withdrawal
 * plans and goal or retirement targets. Pure functions, amounts in the visitor's currency.
 */

/** The monthly rate that compounds to `annualPercent` over a year (as `sipValue` uses). */
export const effectiveMonthlyRate = (annualPercent: number): number =>
  Math.pow(1 + annualPercent / 100, 1 / 12) - 1;

/** One year-end line of a savings scheme. All figures cumulative. */
export type DepositYearRow = {
  year: number;
  deposited: number;
  interest: number;
  balance: number;
};

/**
 * Annual deposits made at the start of each year, compounded yearly: how PPF and SSY credit
 * interest. `depositYears` limits how many years take a deposit (SSY stops after 15).
 */
export const annualDepositSchedule = ({
  yearlyDeposit,
  rate,
  years,
  depositYears = years,
}: {
  yearlyDeposit: number;
  rate: number;
  years: number;
  depositYears?: number;
}): DepositYearRow[] => {
  const rows: DepositYearRow[] = [];
  let balance = 0;
  let deposited = 0;

  for (let year = 1; year <= years; year += 1) {
    if (year <= depositYears) {
      balance += yearlyDeposit;
      deposited += yearlyDeposit;
    }
    balance += balance * (rate / 100);
    rows.push({
      year,
      deposited: Math.round(deposited),
      interest: Math.round(balance - deposited),
      balance: Math.round(balance),
    });
  }
  return rows;
};

/** PPF: 15-year lock-in, extendable in blocks of 5; ₹500 to ₹1.5 lakh a year. */
export const PPF_RULES = { minDeposit: 500, maxDeposit: 150000, baseYears: 15 };

export const ppfSchedule = (input: {
  yearlyDeposit: number;
  rate: number;
  years: number;
}): DepositYearRow[] => annualDepositSchedule(input);

/** SSY: deposits for 15 years, the account matures 21 years after it is opened. */
export const SSY_RULES = {
  minDeposit: 250,
  maxDeposit: 150000,
  depositYears: 15,
  maturityYears: 21,
  maxOpeningAge: 10,
};

export const ssySchedule = (input: {
  yearlyDeposit: number;
  rate: number;
}): DepositYearRow[] =>
  annualDepositSchedule({
    ...input,
    years: SSY_RULES.maturityYears,
    depositYears: SSY_RULES.depositYears,
  });

/** One year-end line of a withdrawal plan. */
export type WithdrawalYearRow = {
  year: number;
  withdrawn: number;
  balance: number;
};

export type SwpResult = {
  rows: WithdrawalYearRow[];
  totalWithdrawn: number;
  finalBalance: number;
  /** The month the money runs out in, or null when it lasts the whole period. */
  depletedInMonth: number | null;
};

/**
 * Systematic withdrawal: the corpus earns for a month, then the withdrawal comes out. The
 * withdrawal can rise every year (to keep up with inflation). Stops when the money runs out.
 */
export const swpSchedule = ({
  corpus,
  monthlyWithdrawal,
  rate,
  years,
  increasePercent = 0,
}: {
  corpus: number;
  monthlyWithdrawal: number;
  rate: number;
  years: number;
  increasePercent?: number;
}): SwpResult => {
  const monthly = effectiveMonthlyRate(rate);
  const totalMonths = Math.round(years * 12);
  const rows: WithdrawalYearRow[] = [];
  let balance = corpus;
  let withdrawn = 0;
  let current = monthlyWithdrawal;
  let depletedInMonth: number | null = null;

  for (let month = 1; month <= totalMonths; month += 1) {
    balance *= 1 + monthly;
    const take = Math.min(current, balance);
    balance -= take;
    withdrawn += take;
    const empty = balance <= 0.005;
    if (empty) {
      balance = 0;
      if (month < totalMonths || take < current) depletedInMonth = month;
    }
    if (month % 12 === 0 || month === totalMonths || empty) {
      rows.push({
        year: Math.ceil(month / 12),
        withdrawn: Math.round(withdrawn),
        balance: Math.round(balance),
      });
    }
    if (empty) break;
    if (month % 12 === 0) current *= 1 + increasePercent / 100;
  }

  return {
    rows,
    totalWithdrawn: Math.round(withdrawn),
    finalBalance: Math.round(Math.max(0, balance)),
    depletedInMonth,
  };
};

/** The level monthly SIP (paid at the start of each month) that grows to `futureValue`. */
export const sipNeededFor = ({
  futureValue,
  rate,
  months,
}: {
  futureValue: number;
  rate: number;
  months: number;
}): number => {
  if (months <= 0 || futureValue <= 0) return 0;
  const i = effectiveMonthlyRate(rate);
  if (i === 0) return futureValue / months;
  return (futureValue * i) / ((Math.pow(1 + i, months) - 1) * (1 + i));
};

export type GoalPlan = {
  /** The target in the money of the year it is needed. */
  futureTarget: number;
  monthlySip: number;
  lumpsumToday: number;
  totalSipInvested: number;
};

/** "I need X in N years": the target after inflation, and what to invest to reach it. */
export const goalPlan = ({
  target,
  years,
  rate,
  inflation = 0,
}: {
  target: number;
  years: number;
  rate: number;
  inflation?: number;
}): GoalPlan => {
  const futureTarget = target * Math.pow(1 + inflation / 100, years);
  const months = Math.round(years * 12);
  const monthlySip = sipNeededFor({ futureValue: futureTarget, rate, months });
  const lumpsumToday = futureTarget / Math.pow(1 + rate / 100, years);
  return {
    futureTarget: Math.round(futureTarget),
    monthlySip: Math.round(monthlySip),
    lumpsumToday: Math.round(lumpsumToday),
    totalSipInvested: Math.round(monthlySip * months),
  };
};

export type RetirementPlan = {
  yearsToRetire: number;
  yearsInRetirement: number;
  /** Monthly expenses in the money of the retirement year. */
  monthlyExpenseAtRetirement: number;
  corpusNeeded: number;
  savingsAtRetirement: number;
  shortfall: number;
  monthlySip: number;
};

/**
 * The corpus that pays inflation-rising monthly expenses (drawn at the start of each month)
 * from retirement to life expectancy while earning `postReturn`, and the SIP that fills the
 * gap left by what is already saved.
 */
export const retirementPlan = ({
  currentAge,
  retireAge,
  lifeExpectancy,
  monthlyExpense,
  inflation,
  preReturn,
  postReturn,
  currentSavings = 0,
}: {
  currentAge: number;
  retireAge: number;
  lifeExpectancy: number;
  monthlyExpense: number;
  inflation: number;
  preReturn: number;
  postReturn: number;
  currentSavings?: number;
}): RetirementPlan => {
  const yearsToRetire = Math.max(0, retireAge - currentAge);
  const yearsInRetirement = Math.max(0, lifeExpectancy - retireAge);
  const expenseAtRetirement =
    monthlyExpense * Math.pow(1 + inflation / 100, yearsToRetire);

  const months = Math.round(yearsInRetirement * 12);
  const g = effectiveMonthlyRate(inflation);
  const j = effectiveMonthlyRate(postReturn);
  const ratio = (1 + g) / (1 + j);
  const corpusNeeded =
    months === 0
      ? 0
      : Math.abs(ratio - 1) < 1e-12
        ? expenseAtRetirement * months
        : (expenseAtRetirement * (1 - Math.pow(ratio, months))) / (1 - ratio);

  const savingsAtRetirement =
    currentSavings * Math.pow(1 + preReturn / 100, yearsToRetire);
  const shortfall = Math.max(0, corpusNeeded - savingsAtRetirement);
  const monthlySip = sipNeededFor({
    futureValue: shortfall,
    rate: preReturn,
    months: Math.round(yearsToRetire * 12),
  });

  return {
    yearsToRetire,
    yearsInRetirement,
    monthlyExpenseAtRetirement: Math.round(expenseAtRetirement),
    corpusNeeded: Math.round(corpusNeeded),
    savingsAtRetirement: Math.round(savingsAtRetirement),
    shortfall: Math.round(shortfall),
    monthlySip: Math.round(monthlySip),
  };
};

/**
 * EPS takes 8.33% of wages up to ₹25,000 a month; the rest of the employer's 12% goes to EPF.
 * The limit was ₹15,000 until 16 September 2026.
 */
export const EPS_WAGE_CEILING = 25000;

export type EpfYearRow = {
  year: number;
  age: number;
  contributed: number;
  interest: number;
  balance: number;
};

/**
 * EPF balance at retirement. Interest accrues monthly on the running balance and is
 * credited at the end of each year; salary rises once a year.
 */
export const epfProjection = ({
  monthlyBasic,
  currentAge,
  retireAge,
  salaryGrowth = 0,
  employeePercent = 12,
  rate,
  currentBalance = 0,
}: {
  monthlyBasic: number;
  currentAge: number;
  retireAge: number;
  salaryGrowth?: number;
  employeePercent?: number;
  rate: number;
  currentBalance?: number;
}): {
  rows: EpfYearRow[];
  balance: number;
  contributed: number;
  interest: number;
} => {
  const years = Math.max(0, Math.round(retireAge - currentAge));
  const rows: EpfYearRow[] = [];
  let balance = currentBalance;
  let contributed = currentBalance;
  let basic = monthlyBasic;

  for (let year = 1; year <= years; year += 1) {
    const eps = Math.min(basic, EPS_WAGE_CEILING) * 0.0833;
    const monthlyIn = basic * (employeePercent / 100) + (basic * 0.12 - eps);
    let accrued = 0;
    for (let month = 1; month <= 12; month += 1) {
      balance += monthlyIn;
      contributed += monthlyIn;
      accrued += balance * (rate / 100 / 12);
    }
    balance += accrued;
    rows.push({
      year,
      age: currentAge + year,
      contributed: Math.round(contributed),
      interest: Math.round(balance - contributed),
      balance: Math.round(balance),
    });
    basic *= 1 + salaryGrowth / 100;
  }

  return {
    rows,
    balance: Math.round(balance),
    contributed: Math.round(contributed),
    interest: Math.round(balance - contributed),
  };
};

export type NpsYearRow = {
  year: number;
  age: number;
  invested: number;
  value: number;
};

/**
 * NPS: monthly contributions until retirement, then at least 40% buys an annuity and the
 * rest can be taken as a lump sum.
 */
export const npsProjection = ({
  monthlyContribution,
  currentAge,
  retireAge,
  rate,
  annuityPercent,
  annuityRate,
  stepUpPercent = 0,
}: {
  monthlyContribution: number;
  currentAge: number;
  retireAge: number;
  rate: number;
  annuityPercent: number;
  annuityRate: number;
  stepUpPercent?: number;
}) => {
  const months = Math.max(0, Math.round((retireAge - currentAge) * 12));
  const i = effectiveMonthlyRate(rate);
  const rows: NpsYearRow[] = [];
  let value = 0;
  let invested = 0;
  let current = monthlyContribution;

  for (let month = 1; month <= months; month += 1) {
    value = (value + current) * (1 + i);
    invested += current;
    if (month % 12 === 0 || month === months) {
      rows.push({
        year: Math.ceil(month / 12),
        age: currentAge + Math.ceil(month / 12),
        invested: Math.round(invested),
        value: Math.round(value),
      });
    }
    if (month % 12 === 0) current *= 1 + stepUpPercent / 100;
  }

  const annuityCorpus = value * (annuityPercent / 100);
  return {
    rows,
    corpus: Math.round(value),
    invested: Math.round(invested),
    lumpsum: Math.round(value - annuityCorpus),
    annuityCorpus: Math.round(annuityCorpus),
    monthlyPension: Math.round((annuityCorpus * (annuityRate / 100)) / 12),
  };
};
