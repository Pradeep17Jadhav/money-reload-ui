import { cagr, swpSchedule } from "@/sdk/finance/planning";
import { fail, ok } from "../types";
import type { CalculatorDefinition } from "../types";

export const swp: CalculatorDefinition = {
  id: "swp",
  formTitle: "Your withdrawal plan",
  defaults: { corpus: 5000000, withdrawal: 30000, rate: 10, years: 20, stepUp: 0 },
  fields: [
    {
      kind: "number",
      key: "corpus",
      label: "Total investment",
      format: "amount",
      min: 10000,
      max: 1000000000,
      step: 1000,
      logScale: true,
      chips: [1000000, 2500000, 5000000, 10000000],
    },
    {
      kind: "number",
      key: "withdrawal",
      label: "Monthly withdrawal",
      format: "amount",
      min: 500,
      max: 10000000,
      step: 500,
      logScale: true,
      chips: [10000, 25000, 50000, 100000],
    },
    {
      kind: "number",
      key: "rate",
      label: "Expected return (p.a.)",
      format: "percent",
      min: 0,
      max: 30,
      step: 0.1,
      chips: [6, 8, 10, 12],
    },
    {
      kind: "number",
      key: "years",
      label: "Time period (years)",
      format: "years",
      min: 1,
      max: 50,
      step: 1,
      chips: [10, 15, 20, 30],
    },
    {
      kind: "number",
      key: "stepUp",
      label: "Yearly increase in withdrawal",
      format: "percent",
      min: 0,
      max: 20,
      step: 1,
      hint: "Raise the withdrawal each year to keep up with inflation.",
      chips: [0, 5, 7],
    },
  ],
  compute: ({ corpus, withdrawal, rate, years, stepUp }) => {
    const result = swpSchedule({
      corpus,
      monthlyWithdrawal: withdrawal,
      rate,
      years,
      stepUpPercent: stepUp,
    });
    if (!result.rows.length) return fail("Enter an investment and a withdrawal to see the plan.");
    const lasted = result.monthsLasted;
    return ok({
      headline: {
        label: "Final value",
        value: result.finalBalance,
        format: "amount",
        caption: lasted
          ? `The money runs out after ${Math.floor(lasted / 12)} years ${lasted % 12} months.`
          : undefined,
      },
      stats: [
        { label: "Total withdrawn", value: result.totalWithdrawn, format: "amount" },
        { label: "Returns earned", value: result.totalEarned, format: "amount" },
      ],
      notes: lasted
        ? [
            "Your withdrawals are larger than what the money earns, so the balance runs out early. Lower the withdrawal or the yearly increase to make it last.",
          ]
        : undefined,
      breakdown: {
        title: "Where the money goes",
        centerLabel: "Total",
        parts: [
          { label: "Withdrawn", value: result.totalWithdrawn },
          { label: "Left at the end", value: result.finalBalance },
        ],
      },
      details: [
        {
          title: "Plan",
          items: [
            { label: "Investment", value: corpus, format: "amount" },
            { label: "First monthly withdrawal", value: withdrawal, format: "amount" },
            { label: "Expected return", value: rate, format: "percent" },
            {
              label: lasted ? "Money lasts" : "Lasts the full period",
              value: lasted ?? years * 12,
              format: "months",
              tone: lasted ? "loss" : "profit",
            },
          ],
        },
      ],
      chart: {
        title: "Balance over time",
        subtitle: "What is left invested at the end of each year",
        rows: result.rows,
        xKey: "year",
        series: [{ key: "balance", label: "Balance", color: "var(--chart-1)" }],
      },
      table: {
        title: "Year by year",
        rows: result.rows,
        periodKey: "year",
        columns: [
          { key: "withdrawn", label: "Withdrawn", format: "amount" },
          { key: "earned", label: "Returns", format: "amount", tone: "gain" },
          { key: "balance", label: "Balance", format: "amount", tone: "value" },
        ],
      },
    });
  },
};

export const cagrCalculator: CalculatorDefinition = {
  id: "cagr",
  formTitle: "Your investment",
  defaults: { start: 100000, end: 250000, years: 5 },
  fields: [
    {
      kind: "number",
      key: "start",
      label: "Initial value",
      format: "amount",
      min: 1,
      max: 10000000000,
      step: 1000,
      logScale: true,
      chips: [10000, 100000, 1000000],
    },
    {
      kind: "number",
      key: "end",
      label: "Final value",
      format: "amount",
      min: 1,
      max: 10000000000,
      step: 1000,
      logScale: true,
      chips: [50000, 250000, 2500000],
    },
    {
      kind: "number",
      key: "years",
      label: "Duration (years)",
      format: "number",
      min: 0.1,
      max: 100,
      step: 0.5,
      chips: [1, 3, 5, 10],
    },
  ],
  compute: ({ start, end, years }) => {
    const rate = cagr(start, end, years);
    if (rate === null) return fail("Enter positive starting and ending values and a duration.");
    const absolute = ((end - start) / start) * 100;
    const rows = Array.from({ length: Math.ceil(years) }, (_, index) => {
      const year = index + 1;
      return { year, value: Math.round(start * Math.pow(1 + rate / 100, Math.min(year, years))) };
    });
    return ok({
      headline: {
        label: "CAGR",
        value: rate,
        format: "percent",
        caption: `Your money grew at ${rate.toFixed(2)}% a year, compounded.`,
      },
      stats: [
        { label: "Absolute return", value: absolute, format: "percent" },
        { label: "Money multiplied", value: end / start, format: "multiple" },
        { label: "Gain", value: end - start, format: "amount" },
      ],
      notes:
        years < 1
          ? ["For less than a year, CAGR annualises the return and can overstate it. Absolute return is the fairer figure."]
          : undefined,
      chart: {
        title: "The same growth, smoothed",
        subtitle: "The value each year had it grown at a steady CAGR",
        rows,
        xKey: "year",
        series: [{ key: "value", label: "Value", color: "var(--chart-1)" }],
      },
    });
  },
};
