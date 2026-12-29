/**
 * Borrowing decisions: paying off a card, how much loan an income supports, prepaying versus
 * investing, and renting versus buying. Pure functions, amounts in the visitor's currency.
 */
import { calculateEmi } from "./loan";
import { effectiveMonthlyRate } from "./planning";

/** The longest payoff this module will walk (50 years), so a tiny payment cannot loop forever. */
export const MAX_PAYOFF_MONTHS = 600;

export type PayoffYearRow = {
  year: number;
  paid: number;
  interest: number;
  balance: number;
};

/**
 * Paying a fixed amount every month off a balance that accrues interest monthly at APR/12.
 * `months` is null when the payment never clears it (it does not even cover the interest).
 */
export const creditCardPayoff = ({
  balance,
  apr,
  monthlyPayment,
}: {
  balance: number;
  apr: number;
  monthlyPayment: number;
}) => {
  const i = apr / 100 / 12;
  const rows: PayoffYearRow[] = [];
  let owed = balance;
  let paid = 0;
  let interest = 0;
  let month = 0;

  if (monthlyPayment <= owed * i + 1e-6 || monthlyPayment <= 0) {
    return { months: null, totalInterest: null, totalPaid: null, rows };
  }

  while (owed > 0.005 && month < MAX_PAYOFF_MONTHS) {
    month += 1;
    const charge = owed * i;
    interest += charge;
    owed += charge;
    const payment = Math.min(monthlyPayment, owed);
    owed -= payment;
    paid += payment;
    if (month % 12 === 0 || owed <= 0.005) {
      rows.push({
        year: Math.ceil(month / 12),
        paid: Math.round(paid),
        interest: Math.round(interest),
        balance: Math.round(Math.max(0, owed)),
      });
    }
  }

  return {
    months: owed > 0.005 ? null : month,
    totalInterest: Math.round(interest),
    totalPaid: Math.round(paid),
    rows,
  };
};

/** Present value of `months` level payments at a monthly rate `i` (paid at month end). */
const presentValueOf = (payment: number, i: number, months: number) =>
  i === 0 ? payment * months : (payment * (1 - Math.pow(1 + i, -months))) / i;

/**
 * How much a lender is likely to lend: EMIs may take up to `foirPercent` of monthly income,
 * less any EMIs already being paid.
 */
export const loanEligibility = ({
  monthlyIncome,
  existingEmis = 0,
  rate,
  years,
  foirPercent = 50,
}: {
  monthlyIncome: number;
  existingEmis?: number;
  rate: number;
  years: number;
  foirPercent?: number;
}) => {
  const maxEmi = Math.max(
    0,
    monthlyIncome * (foirPercent / 100) - existingEmis,
  );
  const months = Math.round(years * 12);
  const loan = presentValueOf(maxEmi, rate / 100 / 12, months);
  return {
    maxEmi: Math.round(maxEmi),
    loanAmount: Math.round(loan),
    totalPayable: Math.round(maxEmi * months),
    totalInterest: Math.round(maxEmi * months - loan),
  };
};

/** Months to clear `principal` with a fixed `emi` at monthly rate `i`. */
const monthsToClear = (principal: number, emi: number, i: number) => {
  if (principal <= 0) return 0;
  if (i === 0) return Math.ceil(principal / emi);
  const x = 1 - (principal * i) / emi;
  if (x <= 0) return Infinity;
  return Math.ceil(-Math.log(x) / Math.log(1 + i));
};

/**
 * Put a spare lump sum into the loan, or invest it? Both paths pay the same EMI. Prepaying
 * keeps the EMI and ends the loan early, after which the EMI is invested every month until
 * the original end date. Investing puts the lump sum to work on day one. Compares what each
 * path holds when the original loan would have ended. Tax on gains is ignored.
 */
export const prepayVsInvest = ({
  outstanding,
  loanRate,
  remainingYears,
  lumpSum,
  investReturn,
}: {
  outstanding: number;
  loanRate: number;
  remainingYears: number;
  lumpSum: number;
  investReturn: number;
}) => {
  const months = Math.round(remainingYears * 12);
  const i = loanRate / 100 / 12;
  const emi = calculateEmi(outstanding, loanRate, months);
  const extra = Math.min(lumpSum, outstanding);
  const monthsAfter = monthsToClear(outstanding - extra, emi, i);
  const monthsSaved = Math.max(0, months - monthsAfter);
  const interestBefore = emi * months - outstanding;
  const interestAfter = Math.max(0, emi * monthsAfter - (outstanding - extra));
  const g = effectiveMonthlyRate(investReturn);
  // Freed EMIs invested at month end after the loan closes.
  const freedValue =
    g === 0
      ? emi * monthsSaved
      : (emi * (Math.pow(1 + g, monthsSaved) - 1)) / g;
  const investedValue = extra * Math.pow(1 + g, months);

  return {
    emi: Math.round(emi),
    monthsSaved,
    interestSaved: Math.round(Math.max(0, interestBefore - interestAfter)),
    prepayWealth: Math.round(freedValue),
    investWealth: Math.round(investedValue),
    better:
      freedValue >= investedValue ? ("prepay" as const) : ("invest" as const),
    difference: Math.round(Math.abs(freedValue - investedValue)),
  };
};

/** What is still owed on a fixed-EMI loan after `months` payments, never below zero. */
const balanceAfter = (
  principal: number,
  emi: number,
  i: number,
  months: number,
) => {
  if (principal <= 0) return 0;
  if (i === 0) return Math.max(0, principal - emi * months);
  const growth = Math.pow(1 + i, months);
  return Math.max(0, principal * growth - (emi * (growth - 1)) / i);
};

export type PrepayYearRow = {
  year: number;
  /** Money held on the prepay path: freed EMIs invested, less the loan still owed. */
  prepay: number;
  /** Money held on the invest path: the lump sum grown, less the loan still owed. */
  invest: number;
};

/**
 * The same two paths as `prepayVsInvest`, year by year, as net worth: what each path holds
 * less what it still owes. The last row agrees with the comparison at the loan's original end.
 */
export const prepayVsInvestSchedule = ({
  outstanding,
  loanRate,
  remainingYears,
  lumpSum,
  investReturn,
}: {
  outstanding: number;
  loanRate: number;
  remainingYears: number;
  lumpSum: number;
  investReturn: number;
}): PrepayYearRow[] => {
  const months = Math.round(remainingYears * 12);
  const i = loanRate / 100 / 12;
  const emi = calculateEmi(outstanding, loanRate, months);
  const extra = Math.min(lumpSum, outstanding);
  const prepaidPrincipal = outstanding - extra;
  const monthsAfter = monthsToClear(prepaidPrincipal, emi, i);
  const g = effectiveMonthlyRate(investReturn);
  const years = Math.ceil(months / 12);

  return Array.from({ length: years }, (_, index) => {
    const month = Math.min((index + 1) * 12, months);
    const freedMonths = Math.max(0, month - monthsAfter);
    const freed =
      g === 0
        ? emi * freedMonths
        : (emi * (Math.pow(1 + g, freedMonths) - 1)) / g;
    const prepayOwed =
      month >= monthsAfter ? 0 : balanceAfter(prepaidPrincipal, emi, i, month);
    const investOwed = balanceAfter(outstanding, emi, i, month);
    const invested = extra * Math.pow(1 + g, month);
    return {
      year: index + 1,
      prepay: Math.round(freed - prepayOwed),
      invest: Math.round(invested - investOwed),
    };
  });
};

export type RentBuyYearRow = {
  year: number;
  buyWealth: number;
  rentWealth: number;
};

/**
 * Buying (down payment plus EMI, home appreciating) against renting (the down payment and
 * the monthly difference between EMI and rent invested). Wealth is home value less the loan
 * still owed for the buyer, and the investments for the renter. Ignores stamp duty, upkeep
 * and taxes, which the page says.
 */
export const rentVsBuy = ({
  homePrice,
  downPaymentPercent,
  loanRate,
  loanYears,
  monthlyRent,
  rentIncrease,
  appreciation,
  investReturn,
  horizonYears,
}: {
  homePrice: number;
  downPaymentPercent: number;
  loanRate: number;
  loanYears: number;
  monthlyRent: number;
  rentIncrease: number;
  appreciation: number;
  investReturn: number;
  horizonYears: number;
}) => {
  const down = homePrice * (downPaymentPercent / 100);
  const principal = homePrice - down;
  const loanMonths = Math.round(loanYears * 12);
  const i = loanRate / 100 / 12;
  const emi = principal > 0 ? calculateEmi(principal, loanRate, loanMonths) : 0;
  const g = effectiveMonthlyRate(investReturn);
  const horizon = Math.round(horizonYears * 12);

  let owed = principal;
  let rent = monthlyRent;
  let investments = down;
  let totalRent = 0;
  const rows: RentBuyYearRow[] = [];

  for (let month = 1; month <= horizon; month += 1) {
    const payment =
      month <= loanMonths && owed > 0 ? Math.min(emi, owed * (1 + i)) : 0;
    if (owed > 0) owed = Math.max(0, owed * (1 + i) - payment);
    investments = investments * (1 + g) + (payment - rent);
    totalRent += rent;
    if (month % 12 === 0) {
      rent *= 1 + rentIncrease / 100;
    }
    if (month % 12 === 0 || month === horizon) {
      const years = month / 12;
      const homeValue = homePrice * Math.pow(1 + appreciation / 100, years);
      rows.push({
        year: Math.ceil(years),
        buyWealth: Math.round(homeValue - owed),
        rentWealth: Math.round(investments),
      });
    }
  }

  const last = rows[rows.length - 1] ?? { buyWealth: down, rentWealth: down };
  return {
    emi: Math.round(emi),
    downPayment: Math.round(down),
    rows,
    buyWealth: last.buyWealth,
    rentWealth: last.rentWealth,
    totalRent: Math.round(totalRent),
    homeValue: Math.round(
      homePrice * Math.pow(1 + appreciation / 100, horizonYears),
    ),
    better:
      last.buyWealth >= last.rentWealth ? ("buy" as const) : ("rent" as const),
  };
};
