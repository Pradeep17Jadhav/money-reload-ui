import { compoundInterest, simpleInterest } from "@/sdk/finance/planning";
import {
  PPF_MAX_DEPOSIT,
  PPF_MIN_DEPOSIT,
  SSY_MAX_DEPOSIT,
  SSY_MIN_DEPOSIT,
  ppfMaturity,
  ssyMaturity,
} from "@/sdk/finance/schemes";
import type { SchemeResult } from "@/sdk/finance/schemes";
import { fail, ok } from "../types";
import type { CalcOutcome, CalculatorDefinition } from "../types";

/** The shared results of a yearly-deposit scheme (PPF, SSY). */
const schemeOutcome = (result: SchemeResult, rate: number, extra?: string[]): CalcOutcome => {
  if (!result.rows.length) return fail("Enter a yearly deposit to see the maturity value.");
  return ok({
    headline: { label: "Maturity value", value: result.maturity, format: "amount" },
    stats: [
      { label: "Total deposited", value: result.invested, format: "amount" },
      { label: "Total interest", value: result.interest, format: "amount" },
      { label: "Money multiplied", value: result.maturity / result.invested, format: "multiple" },
    ],
    notes: extra,
    breakdown: {
      title: "Summary of returns",
      subtitle: "Where the maturity value comes from",
      centerLabel: "Maturity",
      parts: [
        { label: "Deposited", value: result.invested },
        { label: "Interest", value: result.interest },
      ],
    },
    details: [
      {
        title: "Account",
        items: [
          { label: "Interest rate", value: rate, format: "percent" },
          { label: "Account runs for", value: result.rows.length, format: "years" },
          {
            label: "Deposit years",
            value: result.rows.filter((row) => row.deposited > 0).length,
            format: "years",
          },
        ],
      },
    ],
    chart: {
      title: "Growth over time",
      subtitle: "Deposits and interest at the end of each year",
      rows: result.rows.map((row) => ({
        year: row.year,
        invested: row.invested,
        interest: row.balance - row.invested,
      })),
      xKey: "year",
      stacked: true,
      series: [
        { key: "invested", label: "Deposited", color: "var(--chart-2)" },
        { key: "interest", label: "Interest", color: "var(--chart-1)" },
      ],
    },
    table: {
      title: "Year by year",
      rows: result.rows,
      periodKey: "year",
      columns: [
        { key: "deposited", label: "Deposit", format: "amount" },
        { key: "interest", label: "Interest", format: "amount", tone: "gain" },
        { key: "balance", label: "Balance", format: "amount", tone: "value" },
      ],
    },
  });
};

export const ppf: CalculatorDefinition = {
  id: "ppf",
  formTitle: "Your PPF account",
  defaults: { deposit: 150000, rate: 7.1, years: 15 },
  fields: [
    {
      kind: "number",
      key: "deposit",
      label: "Yearly investment",
      format: "amount",
      min: PPF_MIN_DEPOSIT,
      max: PPF_MAX_DEPOSIT,
      step: 500,
      hint: "Between ₹500 and ₹1.5 lakh a year.",
      chips: [12000, 50000, 100000, 150000],
    },
    {
      kind: "number",
      key: "rate",
      label: "Interest rate (p.a.)",
      format: "percent",
      min: 1,
      max: 15,
      step: 0.1,
      hint: "Set by the government every quarter. 7.1% at present.",
      chips: [7.1, 7.6, 8],
    },
    {
      kind: "choice",
      key: "years",
      label: "Time period",
      hint: "15 years, extendable in blocks of 5 years with contributions.",
      options: [
        { label: "15 yrs", value: 15 },
        { label: "20 yrs", value: 20 },
        { label: "25 yrs", value: 25 },
        { label: "30 yrs", value: 30 },
      ],
    },
  ],
  compute: ({ deposit, rate, years }) =>
    schemeOutcome(ppfMaturity({ yearlyDeposit: deposit, rate, years }), rate, [
      "Deposit before the 5th of April each year to earn interest for the whole year. PPF interest and maturity are tax free.",
    ]),
};

export const ssy: CalculatorDefinition = {
  id: "ssy",
  formTitle: "Sukanya Samriddhi account",
  defaults: { deposit: 100000, rate: 8.2, age: 2 },
  fields: [
    {
      kind: "number",
      key: "deposit",
      label: "Yearly investment",
      format: "amount",
      min: SSY_MIN_DEPOSIT,
      max: SSY_MAX_DEPOSIT,
      step: 250,
      hint: "Between ₹250 and ₹1.5 lakh a year.",
      chips: [12000, 50000, 100000, 150000],
    },
    {
      kind: "number",
      key: "rate",
      label: "Interest rate (p.a.)",
      format: "percent",
      min: 1,
      max: 15,
      step: 0.1,
      hint: "Set by the government every quarter. 8.2% at present.",
      chips: [7.6, 8, 8.2],
    },
    {
      kind: "number",
      key: "age",
      label: "Girl's age today (years)",
      format: "years",
      min: 0,
      max: 10,
      step: 1,
      hint: "The account can be opened until she turns 10.",
    },
  ],
  compute: ({ deposit, rate, age }) => {
    const result = ssyMaturity({ yearlyDeposit: deposit, rate });
    return schemeOutcome(result, rate, [
      `Deposits run for 15 years and the account matures 21 years after opening, when she is ${Math.round(age) + 21}.`,
      "Up to half the balance can be withdrawn for education once she turns 18.",
    ]);
  },
};

const COMPOUNDING_OPTIONS = [
  { label: "Yearly", value: 1 },
  { label: "Half-yearly", value: 2 },
  { label: "Quarterly", value: 4 },
  { label: "Monthly", value: 12 },
];

const interestFields = [
  {
    kind: "number" as const,
    key: "principal",
    label: "Principal amount",
    format: "amount" as const,
    min: 100,
    max: 1000000000,
    step: 100,
    logScale: true,
    chips: [10000, 100000, 500000, 1000000],
  },
  {
    kind: "number" as const,
    key: "rate",
    label: "Interest rate (p.a.)",
    format: "percent" as const,
    min: 0.1,
    max: 50,
    step: 0.1,
    chips: [6, 8, 10, 12],
  },
  {
    kind: "number" as const,
    key: "years",
    label: "Time period (years)",
    format: "number" as const,
    min: 0.5,
    max: 50,
    step: 0.5,
    chips: [1, 3, 5, 10],
  },
];

export const compound: CalculatorDefinition = {
  id: "compound-interest",
  formTitle: "Your deposit",
  defaults: { principal: 100000, rate: 8, years: 10, frequency: 4 },
  fields: [
    ...interestFields,
    { kind: "choice", key: "frequency", label: "Compounding", options: COMPOUNDING_OPTIONS },
  ],
  compute: ({ principal, rate, years, frequency }) => {
    const result = compoundInterest({ principal, rate, years, compoundingsPerYear: frequency });
    const simple = simpleInterest({ principal, rate, years });
    if (!result.rows.length) return fail("Enter a principal, a rate and a time period.");
    const effective = (Math.pow(1 + rate / 100 / frequency, frequency) - 1) * 100;
    return ok({
      headline: { label: "Maturity amount", value: result.maturity, format: "amount" },
      stats: [
        { label: "Principal", value: principal, format: "amount" },
        { label: "Total interest", value: result.interest, format: "amount" },
        { label: "Effective annual rate", value: effective, format: "percent" },
      ],
      breakdown: {
        title: "Summary",
        centerLabel: "Maturity",
        parts: [
          { label: "Principal", value: principal },
          { label: "Interest", value: result.interest },
        ],
      },
      details: [
        {
          title: "Compared with simple interest",
          items: [
            { label: "Simple interest", value: simple.interest, format: "amount" },
            { label: "Compound interest", value: result.interest, format: "amount" },
            {
              label: "Extra from compounding",
              value: result.interest - simple.interest,
              format: "amount",
              tone: "profit",
            },
          ],
        },
      ],
      chart: {
        title: "Growth over time",
        rows: result.rows.map((row) => ({
          year: row.year,
          principal,
          interest: row.interest,
        })),
        xKey: "year",
        stacked: true,
        series: [
          { key: "principal", label: "Principal", color: "var(--chart-2)" },
          { key: "interest", label: "Interest", color: "var(--chart-1)" },
        ],
      },
      table: {
        title: "Year by year",
        rows: result.rows,
        periodKey: "year",
        columns: [
          { key: "interest", label: "Interest so far", format: "amount", tone: "gain" },
          { key: "value", label: "Balance", format: "amount", tone: "value" },
        ],
      },
    });
  },
};

export const simple: CalculatorDefinition = {
  id: "simple-interest",
  formTitle: "Your loan or deposit",
  defaults: { principal: 100000, rate: 8, years: 5 },
  fields: interestFields,
  compute: ({ principal, rate, years }) => {
    const result = simpleInterest({ principal, rate, years });
    if (!result.rows.length) return fail("Enter a principal, a rate and a time period.");
    const compounded = compoundInterest({ principal, rate, years, compoundingsPerYear: 1 });
    return ok({
      headline: { label: "Total amount", value: result.maturity, format: "amount" },
      stats: [
        { label: "Principal", value: principal, format: "amount" },
        { label: "Simple interest", value: result.interest, format: "amount" },
        { label: "Interest per year", value: (principal * rate) / 100, format: "amount" },
      ],
      breakdown: {
        title: "Summary",
        centerLabel: "Total",
        parts: [
          { label: "Principal", value: principal },
          { label: "Interest", value: result.interest },
        ],
      },
      details: [
        {
          title: "Compared with yearly compounding",
          items: [
            { label: "Compound interest", value: compounded.interest, format: "amount" },
            {
              label: "Difference",
              value: compounded.interest - result.interest,
              format: "amount",
            },
          ],
        },
      ],
      table: {
        title: "Year by year",
        rows: result.rows,
        periodKey: "year",
        columns: [
          { key: "interest", label: "Interest so far", format: "amount", tone: "gain" },
          { key: "value", label: "Total", format: "amount", tone: "value" },
        ],
      },
    });
  },
};
