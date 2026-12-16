import { retirementPlan } from "@/sdk/finance/planning";
import { epfMaturity, npsMaturity } from "@/sdk/finance/schemes";
import { fail, ok } from "../types";
import type { CalculatorDefinition } from "../types";

const ageField = (key: string, label: string, min: number, max: number, chips?: number[]) => ({
  kind: "number" as const,
  key,
  label,
  format: "years" as const,
  min,
  max,
  step: 1,
  chips,
});

export const retirement: CalculatorDefinition = {
  id: "retirement",
  formTitle: "Your retirement",
  defaults: {
    currentAge: 30,
    retirementAge: 60,
    lifeExpectancy: 85,
    expenses: 50000,
    inflation: 6,
    preReturn: 12,
    postReturn: 7,
    savings: 0,
  },
  fields: [
    ageField("currentAge", "Current age", 18, 70),
    ageField("retirementAge", "Retirement age", 30, 80, [50, 55, 60]),
    ageField("lifeExpectancy", "Plan until age", 50, 100, [80, 85, 90]),
    {
      kind: "number",
      key: "expenses",
      label: "Monthly expenses today",
      format: "amount",
      min: 1000,
      max: 10000000,
      step: 1000,
      logScale: true,
      chips: [30000, 50000, 100000],
    },
    {
      kind: "number",
      key: "savings",
      label: "Retirement savings so far",
      format: "amount",
      min: 0,
      max: 1000000000,
      step: 10000,
      chips: [0, 500000, 2500000],
    },
    {
      kind: "number",
      key: "inflation",
      label: "Expected inflation (p.a.)",
      format: "percent",
      min: 0,
      max: 15,
      step: 0.5,
      chips: [5, 6, 7],
    },
    {
      kind: "number",
      key: "preReturn",
      label: "Return before retirement (p.a.)",
      format: "percent",
      min: 1,
      max: 20,
      step: 0.5,
      chips: [10, 12],
    },
    {
      kind: "number",
      key: "postReturn",
      label: "Return after retirement (p.a.)",
      format: "percent",
      min: 1,
      max: 15,
      step: 0.5,
      hint: "Usually lower: the money moves to safer investments.",
      chips: [6, 7, 8],
    },
  ],
  compute: (values) => {
    const plan = retirementPlan({
      currentAge: values.currentAge,
      retirementAge: values.retirementAge,
      lifeExpectancy: values.lifeExpectancy,
      monthlyExpenses: values.expenses,
      inflation: values.inflation,
      preRetirementReturn: values.preReturn,
      postRetirementReturn: values.postReturn,
      currentSavings: values.savings,
    });
    if (!plan) {
      return fail("Retirement age must be after your current age, and the plan must run past retirement.");
    }
    const sipInvested = plan.monthlySip * plan.yearsToRetire * 12;
    return ok({
      headline: {
        label: "Corpus you need at retirement",
        value: plan.corpusNeeded,
        format: "amount",
      },
      stats: [
        { label: "Monthly SIP needed", value: plan.monthlySip, format: "amount" },
        { label: "Expenses at retirement", value: plan.monthlyExpenseAtRetirement, format: "amount" },
        { label: "Years to retire", value: plan.yearsToRetire, format: "years" },
      ],
      notes:
        plan.monthlySip === 0
          ? ["Your savings so far are on course to cover this corpus on their own."]
          : [
              `Invest ${Math.round(plan.monthlySip).toLocaleString("en-IN")} a month for ${plan.yearsToRetire} years to build it. The corpus pays rising expenses for ${plan.yearsInRetirement} years.`,
            ],
      breakdown: {
        title: "How the corpus is built",
        centerLabel: "Corpus",
        parts: [
          { label: "Savings grown", value: Math.min(plan.savingsGrown, plan.corpusNeeded) },
          { label: "SIP invested", value: sipInvested },
          {
            label: "Returns on SIP",
            value: Math.max(0, plan.corpusNeeded - plan.savingsGrown - sipInvested),
          },
        ],
      },
      details: [
        {
          title: "Plan",
          items: [
            { label: "Monthly expenses today", value: values.expenses, format: "amount" },
            {
              label: "Same lifestyle at retirement",
              value: plan.monthlyExpenseAtRetirement,
              format: "amount",
            },
            { label: "Years in retirement", value: plan.yearsInRetirement, format: "years" },
            { label: "Savings so far, grown", value: plan.savingsGrown, format: "amount" },
          ],
        },
      ],
    });
  },
};

export const epf: CalculatorDefinition = {
  id: "epf",
  formTitle: "Your EPF",
  defaults: {
    basic: 30000,
    currentAge: 28,
    retirementAge: 58,
    employee: 12,
    employer: 3.67,
    growth: 5,
    rate: 8.25,
    balance: 0,
  },
  fields: [
    {
      kind: "number",
      key: "basic",
      label: "Monthly basic salary + DA",
      format: "amount",
      min: 1000,
      max: 10000000,
      step: 500,
      logScale: true,
      chips: [15000, 30000, 50000, 100000],
    },
    ageField("currentAge", "Current age", 18, 57),
    ageField("retirementAge", "Retirement age", 40, 60, [55, 58, 60]),
    {
      kind: "number",
      key: "balance",
      label: "Current EPF balance",
      format: "amount",
      min: 0,
      max: 1000000000,
      step: 1000,
      chips: [0, 100000, 500000],
    },
    {
      kind: "number",
      key: "employee",
      label: "Your contribution",
      format: "percent",
      min: 0,
      max: 100,
      step: 0.5,
      hint: "12% of basic is mandatory; more goes in as VPF.",
      chips: [12],
    },
    {
      kind: "number",
      key: "employer",
      label: "Employer contribution to EPF",
      format: "percent",
      min: 0,
      max: 12,
      step: 0.01,
      hint: "Of the employer's 12%, 8.33% goes to the pension scheme (EPS) and 3.67% to EPF.",
      chips: [3.67, 12],
    },
    {
      kind: "number",
      key: "growth",
      label: "Yearly salary increase",
      format: "percent",
      min: 0,
      max: 30,
      step: 0.5,
      chips: [5, 8, 10],
    },
    {
      kind: "number",
      key: "rate",
      label: "EPF interest rate (p.a.)",
      format: "percent",
      min: 1,
      max: 15,
      step: 0.05,
      chips: [8.25],
    },
  ],
  compute: (values) => {
    if (values.retirementAge <= values.currentAge) {
      return fail("Retirement age must be after your current age.");
    }
    const result = epfMaturity({
      monthlyBasic: values.basic,
      currentAge: values.currentAge,
      retirementAge: values.retirementAge,
      employeePercent: values.employee,
      employerPercent: values.employer,
      salaryGrowth: values.growth,
      rate: values.rate,
      currentBalance: values.balance,
    });
    if (!result.rows.length) return fail("Enter your salary to see the projection.");
    return ok({
      headline: { label: "EPF balance at retirement", value: result.maturity, format: "amount" },
      stats: [
        { label: "Your contributions", value: result.employeeTotal, format: "amount" },
        { label: "Employer contributions", value: result.employerTotal, format: "amount" },
        { label: "Interest earned", value: result.interest, format: "amount" },
      ],
      breakdown: {
        title: "Where the balance comes from",
        centerLabel: "Balance",
        parts: [
          { label: "You", value: result.employeeTotal + values.balance },
          { label: "Employer", value: result.employerTotal },
          { label: "Interest", value: result.interest },
        ],
      },
      details: [
        {
          title: "Assumptions",
          items: [
            { label: "Years of service left", value: result.rows.length, format: "years" },
            { label: "Salary increase", value: values.growth, format: "percent" },
            { label: "Interest rate", value: values.rate, format: "percent" },
          ],
        },
      ],
      chart: {
        title: "Balance over time",
        rows: result.rows.map((row) => ({
          year: row.year,
          invested: row.invested,
          interest: row.balance - row.invested,
        })),
        xKey: "year",
        stacked: true,
        series: [
          { key: "invested", label: "Contributions", color: "var(--chart-2)" },
          { key: "interest", label: "Interest", color: "var(--chart-1)" },
        ],
      },
      table: {
        title: "Year by year",
        rows: result.rows,
        periodKey: "year",
        columns: [
          { key: "deposited", label: "Contributed", format: "amount" },
          { key: "interest", label: "Interest", format: "amount", tone: "gain" },
          { key: "balance", label: "Balance", format: "amount", tone: "value" },
        ],
      },
    });
  },
};

export const nps: CalculatorDefinition = {
  id: "nps",
  formTitle: "Your NPS plan",
  defaults: {
    contribution: 5000,
    currentAge: 30,
    rate: 10,
    stepUp: 0,
    annuityPercent: 40,
    annuityRate: 6,
  },
  fields: [
    {
      kind: "number",
      key: "contribution",
      label: "Monthly contribution",
      format: "amount",
      min: 500,
      max: 10000000,
      step: 500,
      logScale: true,
      chips: [2000, 5000, 10000, 25000],
    },
    ageField("currentAge", "Current age", 18, 59),
    {
      kind: "number",
      key: "rate",
      label: "Expected return (p.a.)",
      format: "percent",
      min: 1,
      max: 20,
      step: 0.5,
      chips: [8, 10, 12],
    },
    {
      kind: "number",
      key: "stepUp",
      label: "Yearly increase in contribution",
      format: "percent",
      min: 0,
      max: 30,
      step: 1,
      chips: [0, 5, 10],
    },
    {
      kind: "number",
      key: "annuityPercent",
      label: "Corpus used for annuity",
      format: "percent",
      min: 20,
      max: 100,
      step: 5,
      hint: "The share that must buy an annuity depends on your account type; 40% is the long-standing minimum.",
      chips: [20, 40, 100],
    },
    {
      kind: "number",
      key: "annuityRate",
      label: "Expected annuity rate (p.a.)",
      format: "percent",
      min: 1,
      max: 12,
      step: 0.5,
      chips: [5, 6, 7],
    },
  ],
  compute: (values) => {
    const result = npsMaturity({
      monthlyContribution: values.contribution,
      currentAge: values.currentAge,
      rate: values.rate,
      stepUpPercent: values.stepUp,
      annuityPercent: values.annuityPercent,
      annuityRate: values.annuityRate,
    });
    if (!result) return fail("NPS contributions run until 60, so your age must be under 60.");
    return ok({
      headline: { label: "Monthly pension", value: result.monthlyPension, format: "amount" },
      stats: [
        { label: "Total corpus at 60", value: result.corpus, format: "amount" },
        { label: "Lump sum (tax free)", value: result.lumpsum, format: "amount" },
        { label: "Total invested", value: result.invested, format: "amount" },
      ],
      breakdown: {
        title: "Corpus at 60",
        centerLabel: "Corpus",
        parts: [
          { label: "Invested", value: result.invested },
          { label: "Returns", value: result.gain },
        ],
      },
      details: [
        {
          title: "At retirement",
          items: [
            { label: "Lump sum withdrawal", value: result.lumpsum, format: "amount" },
            { label: "Used to buy annuity", value: result.annuityCorpus, format: "amount" },
            { label: "Monthly pension", value: result.monthlyPension, format: "amount", tone: "profit" },
            { label: "Years of contribution", value: result.years, format: "years" },
          ],
        },
      ],
    });
  },
};
