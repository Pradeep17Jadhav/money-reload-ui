/**
 * Everyday money maths: interest, growth rates, inflation, GST, HRA and gratuity.
 * Pure functions, amounts in the visitor's currency.
 */

export type InterestYearRow = {
  year: number;
  principal: number;
  interest: number;
  balance: number;
};

/** Compound interest on a single principal, with yearly rows and the simple-interest equivalent. */
export const compoundInterest = ({
  principal,
  rate,
  years,
  compoundingsPerYear,
}: {
  principal: number;
  rate: number;
  years: number;
  compoundingsPerYear: number;
}) => {
  const n = Math.max(1, compoundingsPerYear);
  const valueAt = (t: number) =>
    principal * Math.pow(1 + rate / 100 / n, n * t);
  const rows: InterestYearRow[] = [];
  const whole = Math.ceil(years);
  for (let year = 1; year <= whole; year += 1) {
    const t = Math.min(year, years);
    const balance = valueAt(t);
    rows.push({
      year,
      principal: Math.round(principal),
      interest: Math.round(balance - principal),
      balance: Math.round(balance),
    });
  }
  const maturity = valueAt(years);
  const simple = (principal * rate * years) / 100;
  return {
    rows,
    maturity: Math.round(maturity),
    interest: Math.round(maturity - principal),
    simpleInterest: Math.round(simple),
    effectiveAnnualRate: (Math.pow(1 + rate / 100 / n, n) - 1) * 100,
  };
};

/** Compound annual growth rate between two values, as a percentage. */
export const cagr = ({
  startValue,
  endValue,
  years,
}: {
  startValue: number;
  endValue: number;
  years: number;
}): number | null => {
  if (startValue <= 0 || endValue < 0 || years <= 0) return null;
  return (Math.pow(endValue / startValue, 1 / years) - 1) * 100;
};

export type InflationYearRow = {
  year: number;
  futureCost: number;
  purchasingPower: number;
};

/** What today's cost becomes, and what today's money is worth, after inflation. */
export const inflationImpact = ({
  amount,
  inflation,
  years,
}: {
  amount: number;
  inflation: number;
  years: number;
}) => {
  const factor = (t: number) => Math.pow(1 + inflation / 100, t);
  const rows: InflationYearRow[] = [];
  for (let year = 1; year <= Math.ceil(years); year += 1) {
    const t = Math.min(year, years);
    rows.push({
      year,
      futureCost: Math.round(amount * factor(t)),
      purchasingPower: Math.round(amount / factor(t)),
    });
  }
  return {
    rows,
    futureCost: Math.round(amount * factor(years)),
    purchasingPower: Math.round(amount / factor(years)),
  };
};

export type GstMode = "add" | "remove";

/**
 * GST on an amount. "add" treats the amount as the price before tax; "remove" treats it as
 * a tax-inclusive price and backs the tax out. CGST and SGST each carry half.
 */
export const gstBreakdown = ({
  amount,
  rate,
  mode,
}: {
  amount: number;
  rate: number;
  mode: GstMode;
}) => {
  const net = mode === "add" ? amount : amount / (1 + rate / 100);
  const tax = net * (rate / 100);
  const round2 = (value: number) => Math.round(value * 100) / 100;
  return {
    net: round2(net),
    gst: round2(tax),
    gross: round2(net + tax),
    cgst: round2(tax / 2),
    sgst: round2(tax / 2),
  };
};

/**
 * HRA exemption under the old regime: the least of the HRA received, rent paid over 10% of
 * salary, and 50% (metro) or 40% of salary. Salary here is basic plus DA. Annual figures.
 */
export const hraExemption = ({
  basic,
  da = 0,
  hraReceived,
  rentPaid,
  metro,
}: {
  basic: number;
  da?: number;
  hraReceived: number;
  rentPaid: number;
  metro: boolean;
}) => {
  const salary = basic + da;
  const rentOverTenPercent = Math.max(0, rentPaid - salary * 0.1);
  const salaryShare = salary * (metro ? 0.5 : 0.4);
  const exempt = Math.max(
    0,
    Math.min(hraReceived, rentOverTenPercent, salaryShare),
  );
  return {
    exempt: Math.round(exempt),
    taxable: Math.round(Math.max(0, hraReceived - exempt)),
    limits: {
      hraReceived: Math.round(hraReceived),
      rentOverTenPercent: Math.round(rentOverTenPercent),
      salaryShare: Math.round(salaryShare),
    },
  };
};

/** The tax-free gratuity ceiling for private-sector employees. */
export const GRATUITY_TAX_FREE_LIMIT = 2000000;

/**
 * Gratuity: 15 days' salary for every year of service. Under the Gratuity Act a month has 26
 * working days and a final part-year of six months or more counts as a full year; outside it,
 * a month is 30 days and only completed years count. Salary is the last basic plus DA.
 */
export const gratuity = ({
  monthlySalary,
  years,
  months = 0,
  coveredByAct = true,
}: {
  monthlySalary: number;
  years: number;
  months?: number;
  coveredByAct?: boolean;
}) => {
  const countedYears = coveredByAct ? years + (months >= 6 ? 1 : 0) : years;
  const amount = (15 * monthlySalary * countedYears) / (coveredByAct ? 26 : 30);
  return {
    countedYears,
    amount: Math.round(amount),
    eligible: years >= 5,
    taxFree: Math.round(Math.min(amount, GRATUITY_TAX_FREE_LIMIT)),
    taxable: Math.round(Math.max(0, amount - GRATUITY_TAX_FREE_LIMIT)),
  };
};
