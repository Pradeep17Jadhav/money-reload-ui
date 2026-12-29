import type { CalculatorDefinition } from "@/components/Calculator/Engine/types";
import {
  epfProjection,
  gratuity,
  npsProjection,
  retirementPlan,
  sipValue,
  GRATUITY_TAX_FREE_LIMIT,
} from "@/sdk";
import { bool, num, needs, yearLabel } from "./shared";

export const retirement: CalculatorDefinition = {
  id: "retirement",
  inputsTitle: "About you",
  inputsSubtitle: "Today's expenses, grown by inflation",
  fields: [
    {
      kind: "number",
      key: "age",
      label: "Current age",
      unit: "age",
      min: 18,
      max: 70,
      step: 1,
      default: 30,
      chips: [25, 30, 35, 40, 45],
    },
    {
      kind: "number",
      key: "retireAge",
      label: "Retirement age",
      unit: "age",
      min: 35,
      max: 75,
      step: 1,
      default: 60,
      chips: [45, 50, 55, 60],
    },
    {
      kind: "number",
      key: "lifeExpectancy",
      label: "Plan until age",
      unit: "age",
      min: 60,
      max: 100,
      step: 1,
      default: 85,
      chips: [80, 85, 90],
    },
    {
      kind: "number",
      key: "expense",
      label: "Monthly expenses today",
      unit: "money",
      min: 5000,
      max: 2000000,
      step: 1000,
      default: 50000,
      chips: [30000, 50000, 75000, 100000],
    },
    {
      kind: "number",
      key: "inflation",
      label: "Inflation (yearly)",
      unit: "percent",
      min: 0,
      max: 12,
      step: 0.5,
      default: 6,
      chips: [5, 6, 7],
    },
    {
      kind: "number",
      key: "preReturn",
      label: "Return before retirement",
      unit: "percent",
      min: 1,
      max: 18,
      step: 0.5,
      default: 11,
      chips: [8, 10, 12],
    },
    {
      kind: "number",
      key: "postReturn",
      label: "Return after retirement",
      unit: "percent",
      min: 1,
      max: 14,
      step: 0.5,
      default: 7,
      chips: [6, 7, 8],
    },
    {
      kind: "number",
      key: "savings",
      label: "Savings already set aside",
      unit: "money",
      min: 0,
      max: 100000000,
      step: 10000,
      default: 500000,
      chips: [0, 500000, 1000000, 2500000],
    },
  ],
  compute: (values) => {
    const age = num(values, "age");
    const retireAge = num(values, "retireAge");
    const lifeExpectancy = num(values, "lifeExpectancy");
    if (retireAge <= age)
      return { error: "Retirement age must be after your current age." };
    if (lifeExpectancy <= retireAge)
      return { error: "Plan until an age after you retire." };
    if (num(values, "expense") <= 0) return needs("your monthly expenses");
    const plan = retirementPlan({
      currentAge: age,
      retireAge,
      lifeExpectancy,
      monthlyExpense: num(values, "expense"),
      inflation: num(values, "inflation"),
      preReturn: num(values, "preReturn"),
      postReturn: num(values, "postReturn"),
      currentSavings: num(values, "savings"),
    });
    // Year by year, the savings and the new SIPs grow as the plan assumes, so the last
    // point is the corpus the plan covers and the chart agrees with the headline figure.
    const savings = num(values, "savings");
    const years = Math.max(1, Math.ceil(plan.yearsToRetire));
    const rows = Array.from({ length: years }, (_, index) => {
      const year = index + 1;
      const covered = sipValue({
        monthlyAmount: plan.monthlySip,
        initialAmount: savings,
        rate: num(values, "preReturn"),
        tenure: { years: Math.min(year, plan.yearsToRetire), months: 0, days: 0 },
      });
      return {
        label: yearLabel(year),
        covered: Math.round(covered),
        corpus: Math.round(plan.corpusNeeded),
      };
    });

    return {
      headline: {
        label: "Retirement corpus needed",
        value: plan.corpusNeeded,
        format: "money",
      },
      stats: [
        {
          label: "Monthly SIP to get there",
          value: plan.monthlySip,
          format: "money",
        },
        {
          label: "Monthly expenses at retirement",
          value: plan.monthlyExpenseAtRetirement,
          format: "money",
        },
      ],
      notice:
        plan.shortfall === 0
          ? {
              tone: "info",
              text: "Your current savings already grow to the corpus you need. Keep them invested.",
            }
          : undefined,
      breakdown: {
        title: "How the corpus is covered",
        centerLabel: "Corpus",
        parts: [
          {
            label: "Existing savings, grown",
            value: Math.min(plan.savingsAtRetirement, plan.corpusNeeded),
          },
          { label: "From new SIPs", value: plan.shortfall },
        ],
      },
      chart: {
        title: "Savings growing towards the corpus",
        description:
          "Your savings and new SIPs, year by year, against the corpus you need",
        type: "lines",
        series: [
          { key: "covered", label: "Savings and SIPs" },
          { key: "corpus", label: "Corpus needed" },
        ],
        rows,
      },
      details: [
        {
          title: "Timeline",
          rows: [
            {
              label: "Years until retirement",
              value: plan.yearsToRetire,
              format: "years",
            },
            {
              label: "Years in retirement",
              value: plan.yearsInRetirement,
              format: "years",
            },
          ],
        },
        {
          title: "Money",
          rows: [
            {
              label: "Savings at retirement",
              value: plan.savingsAtRetirement,
              format: "money",
            },
            {
              label: "Shortfall",
              value: plan.shortfall,
              format: "money",
              tone: plan.shortfall ? "loss" : "gain",
            },
            {
              label: "Monthly SIP needed",
              value: plan.monthlySip,
              format: "money",
            },
          ],
        },
      ],
    };
  },
};

export const epf: CalculatorDefinition = {
  id: "epf",
  inputsTitle: "Salary and PF",
  inputsSubtitle: "Basic pay plus dearness allowance",
  fields: [
    {
      kind: "number",
      key: "basic",
      label: "Monthly basic + DA",
      unit: "money",
      min: 5000,
      max: 1000000,
      step: 1000,
      default: 40000,
      chips: [15000, 25000, 50000, 100000],
      scaleOutsideINR: false,
    },
    {
      kind: "number",
      key: "age",
      label: "Current age",
      unit: "age",
      min: 18,
      max: 57,
      step: 1,
      default: 28,
      chips: [25, 30, 35, 40],
    },
    {
      kind: "number",
      key: "retireAge",
      label: "Retirement age",
      unit: "age",
      min: 40,
      max: 60,
      step: 1,
      default: 58,
      chips: [55, 58, 60],
    },
    {
      kind: "number",
      key: "growth",
      label: "Yearly salary increase",
      unit: "percent",
      min: 0,
      max: 20,
      step: 1,
      default: 6,
      chips: [5, 8, 10],
    },
    {
      kind: "number",
      key: "employee",
      label: "Your contribution",
      unit: "percent",
      min: 12,
      max: 100,
      step: 1,
      default: 12,
      chips: [12, 15, 20],
      hint: "12% is mandatory; anything above is VPF",
    },
    {
      kind: "number",
      key: "rate",
      label: "EPF interest rate",
      unit: "percent",
      min: 5,
      max: 10,
      step: 0.05,
      default: 8.25,
      chips: [8, 8.25, 8.5],
      hint: "8.25% declared for FY 2025-26",
    },
    {
      kind: "number",
      key: "balance",
      label: "Current EPF balance",
      unit: "money",
      min: 0,
      max: 50000000,
      step: 10000,
      default: 0,
      chips: [0, 100000, 500000, 1000000],
      scaleOutsideINR: false,
    },
  ],
  compute: (values) => {
    const age = num(values, "age");
    const retireAge = num(values, "retireAge");
    if (num(values, "basic") <= 0) return needs("your monthly basic pay");
    if (retireAge <= age)
      return { error: "Retirement age must be after your current age." };
    const result = epfProjection({
      monthlyBasic: num(values, "basic"),
      currentAge: age,
      retireAge,
      salaryGrowth: num(values, "growth"),
      employeePercent: num(values, "employee"),
      rate: num(values, "rate"),
      currentBalance: num(values, "balance"),
    });
    const rows = result.rows.map((row) => ({
      label: `Age ${row.age}`,
      contributed: row.contributed,
      interest: row.interest,
      balance: row.balance,
    }));
    return {
      headline: {
        label: "EPF balance at retirement",
        value: result.balance,
        format: "money",
      },
      stats: [
        { label: "Contributions", value: result.contributed, format: "money" },
        { label: "Interest earned", value: result.interest, format: "money" },
      ],
      notice: {
        tone: "info",
        text: "Of the employer's 12%, 8.33% of pay up to ₹25,000 goes to the pension scheme (EPS), not to EPF, so it is left out here.",
      },
      breakdown: {
        title: "What makes up the balance",
        centerLabel: "Balance",
        parts: [
          { label: "Contributions", value: result.contributed },
          { label: "Interest", value: result.interest },
        ],
      },
      chart: {
        title: "Balance by age",
        type: "stacked",
        series: [
          { key: "contributed", label: "Contributions" },
          { key: "interest", label: "Interest" },
        ],
        rows,
      },
      table: {
        title: "Year by year",
        rowHeader: "Age",
        columns: [
          { key: "contributed", label: "Contributions" },
          { key: "interest", label: "Interest" },
          { key: "balance", label: "Balance" },
        ],
        rows,
        emphasise: "balance",
      },
    };
  },
};

export const nps: CalculatorDefinition = {
  id: "nps",
  inputsTitle: "NPS details",
  fields: [
    {
      kind: "number",
      key: "monthly",
      label: "Monthly contribution",
      unit: "money",
      min: 500,
      max: 500000,
      step: 500,
      default: 10000,
      chips: [5000, 10000, 25000, 50000],
      scaleOutsideINR: false,
    },
    {
      kind: "number",
      key: "age",
      label: "Current age",
      unit: "age",
      min: 18,
      max: 69,
      step: 1,
      default: 30,
      chips: [25, 30, 35, 40],
    },
    {
      kind: "number",
      key: "retireAge",
      label: "Exit age",
      unit: "age",
      min: 60,
      max: 75,
      step: 1,
      default: 60,
      chips: [60, 65, 70],
    },
    {
      kind: "number",
      key: "rate",
      label: "Expected return (yearly)",
      unit: "percent",
      min: 5,
      max: 14,
      step: 0.5,
      default: 10,
      chips: [8, 10, 12],
    },
    {
      kind: "number",
      key: "annuity",
      label: "Share used for annuity",
      unit: "percent",
      min: 40,
      max: 100,
      step: 5,
      default: 40,
      chips: [40, 50, 60, 100],
      hint: "At least 40% must buy an annuity",
    },
    {
      kind: "number",
      key: "annuityRate",
      label: "Annuity rate (yearly)",
      unit: "percent",
      min: 3,
      max: 10,
      step: 0.5,
      default: 6,
      chips: [5, 6, 7],
    },
  ],
  compute: (values) => {
    const age = num(values, "age");
    const retireAge = num(values, "retireAge");
    if (num(values, "monthly") <= 0) return needs("a monthly contribution");
    if (retireAge <= age)
      return { error: "Exit age must be after your current age." };
    const result = npsProjection({
      monthlyContribution: num(values, "monthly"),
      currentAge: age,
      retireAge,
      rate: num(values, "rate"),
      annuityPercent: Math.max(40, num(values, "annuity")),
      annuityRate: num(values, "annuityRate"),
    });
    const rows = result.rows.map((row) => ({
      label: `Age ${row.age}`,
      invested: row.invested,
      gain: row.value - row.invested,
      value: row.value,
    }));
    return {
      headline: {
        label: "Monthly pension",
        value: result.monthlyPension,
        format: "money",
      },
      stats: [
        { label: "Total corpus", value: result.corpus, format: "money" },
        { label: "Lump sum at exit", value: result.lumpsum, format: "money" },
        { label: "Invested", value: result.invested, format: "money" },
      ],
      breakdown: {
        title: "How the corpus is used",
        centerLabel: "Corpus",
        parts: [
          { label: "Lump sum", value: result.lumpsum },
          { label: "Buys the annuity", value: result.annuityCorpus },
        ],
      },
      chart: {
        title: "Corpus by age",
        type: "stacked",
        series: [
          { key: "invested", label: "Invested" },
          { key: "gain", label: "Returns" },
        ],
        rows,
      },
      table: {
        title: "Year by year",
        rowHeader: "Age",
        columns: [
          { key: "invested", label: "Invested" },
          { key: "gain", label: "Returns" },
          { key: "value", label: "Corpus" },
        ],
        rows,
        emphasise: "value",
      },
    };
  },
};

export const gratuityCalculator: CalculatorDefinition = {
  id: "gratuity",
  inputsTitle: "Salary and service",
  fields: [
    {
      kind: "number",
      key: "salary",
      label: "Last monthly basic + DA",
      unit: "money",
      min: 5000,
      max: 2000000,
      step: 1000,
      default: 60000,
      chips: [25000, 50000, 75000, 100000],
      scaleOutsideINR: false,
    },
    {
      kind: "number",
      key: "years",
      label: "Years of service",
      unit: "years",
      min: 0,
      max: 50,
      step: 1,
      default: 8,
      chips: [5, 10, 15, 20, 25],
    },
    {
      kind: "number",
      key: "months",
      label: "Extra months of service",
      unit: "count",
      min: 0,
      max: 11,
      step: 1,
      default: 7,
      chips: [0, 3, 6, 9],
    },
    {
      kind: "toggle",
      key: "covered",
      label: "Employer is covered by the Gratuity Act",
      description: "Most employers with 10 or more staff are",
      default: true,
    },
  ],
  compute: (values) => {
    if (num(values, "salary") <= 0) return needs("your last monthly salary");
    const result = gratuity({
      monthlySalary: num(values, "salary"),
      years: Math.floor(num(values, "years")),
      months: Math.floor(num(values, "months")),
      coveredByAct: bool(values, "covered"),
    });
    return {
      headline: {
        label: "Gratuity payable",
        value: result.amount,
        format: "money",
      },
      stats: [
        { label: "Years counted", value: result.countedYears, format: "years" },
        { label: "Tax-free part", value: result.taxFree, format: "money" },
      ],
      notice: !result.eligible
        ? {
            tone: "warning",
            text: "Gratuity is normally paid only after five years of continuous service (except on death or disability). The amount shows what it would be.",
          }
        : result.taxable > 0
          ? {
              tone: "info",
              text: `Gratuity above ₹${(GRATUITY_TAX_FREE_LIMIT / 100000).toFixed(0)} lakh is taxable for private-sector employees.`,
            }
          : undefined,
      chart: {
        title: "Gratuity by years of service",
        description:
          "The same salary and rule, for longer or shorter service",
        type: "bars",
        series: [{ key: "gratuity", label: "Gratuity" }],
        rows: [5, 10, 15, 20, 25, 30].map((years) => ({
          label: `${years} years`,
          gratuity: gratuity({
            monthlySalary: num(values, "salary"),
            years,
            months: 0,
            coveredByAct: bool(values, "covered"),
          }).amount,
        })),
      },
      details: [
        {
          title: "Working",
          rows: [
            {
              label: "Formula",
              value: bool(values, "covered")
                ? "15 × salary × years ÷ 26"
                : "15 × salary × years ÷ 30",
            },
            {
              label: "Years counted",
              value: result.countedYears,
              format: "years",
            },
            { label: "Gratuity", value: result.amount, format: "money" },
            { label: "Taxable part", value: result.taxable, format: "money" },
          ],
        },
      ],
    };
  },
};
