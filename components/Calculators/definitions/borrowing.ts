import type { CalculatorDefinition } from "@/components/Calculator/Engine/types";
import {
  creditCardPayoff,
  loanEligibility,
  prepayVsInvest,
  prepayVsInvestSchedule,
  rentVsBuy,
} from "@/sdk";
import { num, needs, yearLabel } from "./shared";

export const loanEligibilityCalculator: CalculatorDefinition = {
  id: "loan-eligibility",
  inputsTitle: "Income and loan",
  inputsSubtitle: "Lenders cap all EMIs at a share of your income",
  fields: [
    {
      kind: "number",
      key: "income",
      label: "Net monthly income",
      unit: "money",
      min: 10000,
      max: 5000000,
      step: 1000,
      default: 120000,
      chips: [50000, 100000, 200000, 500000],
    },
    {
      kind: "number",
      key: "emis",
      label: "Existing EMIs (monthly)",
      unit: "money",
      min: 0,
      max: 2000000,
      step: 1000,
      default: 0,
      chips: [0, 10000, 25000, 50000],
    },
    {
      kind: "number",
      key: "rate",
      label: "Interest rate",
      unit: "percent",
      min: 5,
      max: 20,
      step: 0.1,
      default: 8.5,
      chips: [8, 8.5, 9, 10],
    },
    {
      kind: "number",
      key: "years",
      label: "Loan tenure (years)",
      unit: "years",
      min: 1,
      max: 30,
      step: 1,
      default: 20,
      chips: [10, 15, 20, 25, 30],
    },
    {
      kind: "number",
      key: "foir",
      label: "Share of income for EMIs",
      unit: "percent",
      min: 30,
      max: 70,
      step: 5,
      default: 50,
      chips: [40, 50, 60],
      hint: "Lenders usually allow 40% to 60%",
    },
  ],
  compute: (values) => {
    if (num(values, "income") <= 0) return needs("your monthly income");
    const result = loanEligibility({
      monthlyIncome: num(values, "income"),
      existingEmis: num(values, "emis"),
      rate: num(values, "rate"),
      years: num(values, "years"),
      foirPercent: num(values, "foir"),
    });
    if (result.maxEmi <= 0) {
      return {
        error:
          "Your existing EMIs already use the share of income lenders allow, so a new loan is unlikely.",
      };
    }
    // The same income and rate, over the usual tenures: how the loan grows with time.
    const tenures = [5, 10, 15, 20, 25, 30];
    const rows = tenures.map((years) => ({
      label: `${years} years`,
      loan: loanEligibility({
        monthlyIncome: num(values, "income"),
        existingEmis: num(values, "emis"),
        rate: num(values, "rate"),
        years,
        foirPercent: num(values, "foir"),
      }).loanAmount,
    }));
    return {
      headline: {
        label: "You could borrow up to",
        value: result.loanAmount,
        format: "money",
      },
      stats: [
        { label: "Maximum EMI", value: result.maxEmi, format: "money" },
        {
          label: "Total interest",
          value: result.totalInterest,
          format: "money",
        },
      ],
      breakdown: {
        title: "Total repayment",
        centerLabel: "Repaid",
        parts: [
          { label: "Loan amount", value: result.loanAmount },
          { label: "Interest", value: result.totalInterest },
        ],
      },
      chart: {
        title: "Loan you can take, by tenure",
        description:
          "The same EMI budget and rate, over longer or shorter loans",
        type: "bars",
        series: [{ key: "loan", label: "Loan amount" }],
        rows,
      },
      notice: {
        tone: "info",
        text: "An estimate. Lenders also weigh your credit score, age, job stability and the property's value.",
      },
    };
  },
};

export const prepayVsInvestCalculator: CalculatorDefinition = {
  id: "prepay-vs-invest",
  inputsTitle: "Loan and spare money",
  inputsSubtitle: "Same EMI either way",
  fields: [
    {
      kind: "number",
      key: "outstanding",
      label: "Loan outstanding",
      unit: "money",
      min: 100000,
      max: 100000000,
      step: 50000,
      default: 3000000,
      chips: [1000000, 2500000, 5000000, 10000000],
    },
    {
      kind: "number",
      key: "loanRate",
      label: "Loan interest rate",
      unit: "percent",
      min: 4,
      max: 20,
      step: 0.1,
      default: 8.75,
      chips: [8, 8.5, 9, 10],
    },
    {
      kind: "number",
      key: "years",
      label: "Years left on the loan",
      unit: "years",
      min: 1,
      max: 30,
      step: 1,
      default: 15,
      chips: [5, 10, 15, 20],
    },
    {
      kind: "number",
      key: "lumpSum",
      label: "Spare money",
      unit: "money",
      min: 10000,
      max: 50000000,
      step: 10000,
      default: 500000,
      chips: [100000, 250000, 500000, 1000000],
    },
    {
      kind: "number",
      key: "investReturn",
      label: "Expected investment return",
      unit: "percent",
      min: 0,
      max: 20,
      step: 0.5,
      default: 11,
      chips: [7, 9, 11, 13],
    },
  ],
  compute: (values) => {
    if (num(values, "outstanding") <= 0) return needs("the loan outstanding");
    if (num(values, "lumpSum") <= 0) return needs("the spare amount");
    const result = prepayVsInvest({
      outstanding: num(values, "outstanding"),
      loanRate: num(values, "loanRate"),
      remainingYears: num(values, "years"),
      lumpSum: num(values, "lumpSum"),
      investReturn: num(values, "investReturn"),
    });
    const verdict =
      result.better === "prepay" ? "Prepay the loan" : "Invest the money";
    const netWorth = prepayVsInvestSchedule({
      outstanding: num(values, "outstanding"),
      loanRate: num(values, "loanRate"),
      remainingYears: num(values, "years"),
      lumpSum: num(values, "lumpSum"),
      investReturn: num(values, "investReturn"),
    });
    const rows = netWorth.map((row) => ({
      label: yearLabel(row.year),
      prepay: row.prepay,
      invest: row.invest,
    }));
    return {
      headline: { label: "Better choice", value: verdict, format: "text" },
      stats: [
        { label: "Ahead by", value: result.difference, format: "money" },
        {
          label: "Interest saved by prepaying",
          value: result.interestSaved,
          format: "money",
        },
        {
          label: "Loan ends earlier by",
          value: result.monthsSaved,
          format: "months",
        },
      ],
      details: [
        {
          title: "If you prepay",
          rows: [
            { label: "EMI (unchanged)", value: result.emi, format: "money" },
            {
              label: "Months saved",
              value: result.monthsSaved,
              format: "months",
            },
            {
              label: "Interest saved",
              value: result.interestSaved,
              format: "money",
            },
            {
              label: "Freed EMIs invested, at loan's original end",
              value: result.prepayWealth,
              format: "money",
              tone: result.better === "prepay" ? "gain" : undefined,
            },
          ],
        },
        {
          title: "If you invest",
          rows: [
            {
              label: "Invested today",
              value: num(values, "lumpSum"),
              format: "money",
            },
            {
              label: "Value at loan's original end",
              value: result.investWealth,
              format: "money",
              tone: result.better === "invest" ? "gain" : undefined,
            },
          ],
        },
      ],
      breakdown: {
        title: "Wealth at the loan's original end date",
        centerLabel: "Compared",
        parts: [
          { label: "Prepay path", value: result.prepayWealth },
          { label: "Invest path", value: result.investWealth },
        ],
      },
      chart: {
        title: "Net worth by year",
        description:
          "What each path holds, less the loan still owed. The last point is the comparison above.",
        type: "lines",
        series: [
          { key: "prepay", label: "Prepay" },
          { key: "invest", label: "Invest" },
        ],
        rows,
      },
      notice: {
        tone: "info",
        text: "Ignores tax: home loan interest can be deductible under the old regime, and investment gains can be taxed. Prepaying is a guaranteed return; investing is not.",
      },
    };
  },
};

export const creditCardPayoffCalculator: CalculatorDefinition = {
  id: "credit-card-payoff",
  inputsTitle: "Card balance",
  fields: [
    {
      kind: "number",
      key: "balance",
      label: "Outstanding balance",
      unit: "money",
      min: 1000,
      max: 5000000,
      step: 1000,
      default: 100000,
      chips: [25000, 50000, 100000, 250000],
    },
    {
      kind: "number",
      key: "apr",
      label: "Interest rate (yearly)",
      unit: "percent",
      min: 0,
      max: 60,
      step: 0.5,
      default: 42,
      chips: [24, 36, 42, 48],
      hint: "Indian cards charge about 3.5% a month (42% a year)",
    },
    {
      kind: "number",
      key: "payment",
      label: "Monthly payment",
      unit: "money",
      min: 500,
      max: 1000000,
      step: 500,
      default: 10000,
      chips: [5000, 10000, 20000, 50000],
    },
  ],
  compute: (values) => {
    if (num(values, "balance") <= 0) return needs("the card balance");
    const result = creditCardPayoff({
      balance: num(values, "balance"),
      apr: num(values, "apr"),
      monthlyPayment: num(values, "payment"),
    });
    if (result.months === null) {
      // No totals means the payment never covers the monthly interest; totals with no month
      // count means it only clears after the 50-year limit.
      return {
        error:
          result.totalInterest === null
            ? "This payment does not even cover the monthly interest, so the balance would never be cleared. Pay more each month."
            : "At this payment the balance takes more than 50 years to clear. Pay more each month.",
      };
    }
    const rows = result.rows.map((row) => ({
      label: yearLabel(row.year),
      paid: row.paid,
      interest: row.interest,
      balance: row.balance,
    }));
    return {
      headline: {
        label: "Debt-free in",
        value: result.months,
        format: "months",
      },
      stats: [
        {
          label: "Total interest",
          value: result.totalInterest ?? 0,
          format: "money",
        },
        { label: "Total paid", value: result.totalPaid ?? 0, format: "money" },
      ],
      breakdown: {
        title: "What you will pay",
        centerLabel: "Total",
        parts: [
          { label: "Balance", value: num(values, "balance") },
          { label: "Interest", value: result.totalInterest ?? 0 },
        ],
      },
      chart:
        rows.length > 1
          ? {
              title: "Balance left",
              type: "lines",
              series: [
                { key: "balance", label: "Balance" },
                { key: "interest", label: "Interest paid so far" },
              ],
              rows,
            }
          : undefined,
      notice: {
        tone: "info",
        text: "Assumes no new spending on the card. Moving the balance to a lower-rate personal loan can cut the interest sharply.",
      },
    };
  },
};

export const rentVsBuyCalculator: CalculatorDefinition = {
  id: "rent-vs-buy",
  inputsTitle: "Home and rent",
  inputsSubtitle: "Compared over the years you plan to stay",
  fields: [
    {
      kind: "number",
      key: "price",
      label: "Home price",
      unit: "money",
      min: 500000,
      max: 200000000,
      step: 100000,
      default: 10000000,
      chips: [5000000, 10000000, 20000000],
    },
    {
      kind: "number",
      key: "down",
      label: "Down payment",
      unit: "percent",
      min: 10,
      max: 100,
      step: 5,
      default: 20,
      chips: [10, 20, 30, 50],
    },
    {
      kind: "number",
      key: "loanRate",
      label: "Home loan rate",
      unit: "percent",
      min: 4,
      max: 15,
      step: 0.1,
      default: 8.5,
      chips: [8, 8.5, 9],
    },
    {
      kind: "number",
      key: "loanYears",
      label: "Loan tenure (years)",
      unit: "years",
      min: 5,
      max: 30,
      step: 1,
      default: 20,
      chips: [15, 20, 25],
    },
    {
      kind: "number",
      key: "rent",
      label: "Monthly rent for a similar home",
      unit: "money",
      min: 2000,
      max: 1000000,
      step: 1000,
      default: 30000,
      chips: [15000, 25000, 40000, 60000],
    },
    {
      kind: "number",
      key: "rentIncrease",
      label: "Yearly rent increase",
      unit: "percent",
      min: 0,
      max: 15,
      step: 0.5,
      default: 5,
      chips: [3, 5, 7, 10],
    },
    {
      kind: "number",
      key: "appreciation",
      label: "Home price growth (yearly)",
      unit: "percent",
      min: 0,
      max: 15,
      step: 0.5,
      default: 5,
      chips: [3, 5, 7],
    },
    {
      kind: "number",
      key: "investReturn",
      label: "Return on investments",
      unit: "percent",
      min: 0,
      max: 18,
      step: 0.5,
      default: 10,
      chips: [7, 10, 12],
    },
    {
      kind: "number",
      key: "horizon",
      label: "Years you plan to stay",
      unit: "years",
      min: 1,
      max: 30,
      step: 1,
      default: 15,
      chips: [5, 10, 15, 20],
    },
  ],
  compute: (values) => {
    if (num(values, "price") <= 0) return needs("the home price");
    const result = rentVsBuy({
      homePrice: num(values, "price"),
      downPaymentPercent: num(values, "down"),
      loanRate: num(values, "loanRate"),
      loanYears: num(values, "loanYears"),
      monthlyRent: num(values, "rent"),
      rentIncrease: num(values, "rentIncrease"),
      appreciation: num(values, "appreciation"),
      investReturn: num(values, "investReturn"),
      horizonYears: num(values, "horizon"),
    });
    const rows = result.rows.map((row) => ({
      label: yearLabel(row.year),
      buyWealth: row.buyWealth,
      rentWealth: row.rentWealth,
    }));
    // The first year in which buying holds more than renting, if it ever does in the period.
    const crossover = result.rows.find(
      (row) => row.buyWealth >= row.rentWealth,
    );
    return {
      headline: {
        label: "Better choice",
        value: result.better === "buy" ? "Buy the home" : "Rent and invest",
        format: "text",
      },
      stats: [
        {
          label: "Wealth if you buy",
          value: result.buyWealth,
          format: "money",
        },
        {
          label: "Wealth if you rent",
          value: result.rentWealth,
          format: "money",
        },
        {
          label: "Ahead by",
          value: Math.abs(result.buyWealth - result.rentWealth),
          format: "money",
        },
      ],
      details: [
        {
          title: "Buying",
          rows: [
            {
              label: "Down payment",
              value: result.downPayment,
              format: "money",
            },
            { label: "EMI", value: result.emi, format: "money" },
            {
              label: "Home value at the end",
              value: result.homeValue,
              format: "money",
            },
            {
              label: "Buying first pulls ahead in",
              value: crossover
                ? yearLabel(crossover.year)
                : "Not within the period",
            },
          ],
        },
        {
          title: "Renting",
          rows: [
            {
              label: "Rent paid in total",
              value: result.totalRent,
              format: "money",
            },
            {
              label: "Investments at the end",
              value: result.rentWealth,
              format: "money",
            },
          ],
        },
      ],
      chart: {
        title: "Wealth over time",
        description: "Home value minus loan owed, against investments",
        type: "lines",
        series: [
          { key: "buyWealth", label: "Buy" },
          { key: "rentWealth", label: "Rent and invest" },
        ],
        rows,
      },
      table: {
        title: "Year by year",
        rowHeader: "Period",
        columns: [
          { key: "buyWealth", label: "Buy" },
          { key: "rentWealth", label: "Rent and invest" },
        ],
        rows,
      },
      notice: {
        tone: "info",
        text: "Leaves out stamp duty, registration, maintenance, property tax and tax benefits. Renting assumes you invest the down payment and any monthly savings.",
      },
    };
  },
};
