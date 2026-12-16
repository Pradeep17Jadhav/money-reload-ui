import type { CalculatorDefinition } from "@/components/Calculator/Engine/types";
import { compoundInterest, inflationImpact } from "@/sdk";
import { num, needs, yearLabel } from "./shared";

const FREQUENCIES: Record<string, number> = {
  yearly: 1,
  halfYearly: 2,
  quarterly: 4,
  monthly: 12,
};

export const compoundInterestCalculator: CalculatorDefinition = {
  id: "compound-interest",
  inputsTitle: "Principal and rate",
  fields: [
    {
      kind: "number",
      key: "principal",
      label: "Principal amount",
      unit: "money",
      min: 1000,
      max: 100000000,
      step: 1000,
      default: 100000,
      chips: [50000, 100000, 500000, 1000000],
    },
    {
      kind: "number",
      key: "rate",
      label: "Interest rate (yearly)",
      unit: "percent",
      min: 0,
      max: 30,
      step: 0.25,
      default: 8,
      chips: [6, 7, 8, 10, 12],
    },
    {
      kind: "number",
      key: "years",
      label: "Time period (years)",
      unit: "years",
      min: 1,
      max: 50,
      step: 1,
      default: 10,
      chips: [3, 5, 10, 15, 20],
    },
    {
      kind: "choice",
      key: "frequency",
      label: "Compounded",
      options: [
        { label: "Yearly", value: "yearly" },
        { label: "Half-yearly", value: "halfYearly" },
        { label: "Quarterly", value: "quarterly" },
        { label: "Monthly", value: "monthly" },
      ],
      default: "quarterly",
    },
  ],
  compute: (values) => {
    const principal = num(values, "principal");
    if (principal <= 0) return needs("a principal amount");
    const result = compoundInterest({
      principal,
      rate: num(values, "rate"),
      years: num(values, "years"),
      compoundingsPerYear: FREQUENCIES[String(values.frequency)] ?? 4,
    });
    const rows = result.rows.map((row) => ({
      label: yearLabel(row.year),
      principal: row.principal,
      interest: row.interest,
      balance: row.balance,
    }));
    return {
      headline: {
        label: "Maturity amount",
        value: result.maturity,
        format: "money",
      },
      stats: [
        { label: "Compound interest", value: result.interest, format: "money" },
        {
          label: "Simple interest would be",
          value: result.simpleInterest,
          format: "money",
        },
        {
          label: "Effective yearly rate",
          value: result.effectiveAnnualRate,
          format: "percent",
        },
      ],
      breakdown: {
        title: "What makes up the maturity",
        centerLabel: "Maturity",
        parts: [
          { label: "Principal", value: principal },
          { label: "Interest", value: result.interest },
        ],
      },
      chart: {
        title: "Growth over time",
        type: "stacked",
        series: [
          { key: "principal", label: "Principal" },
          { key: "interest", label: "Interest" },
        ],
        rows,
      },
      table: {
        title: "Year by year",
        rowHeader: "Period",
        columns: [
          { key: "interest", label: "Interest" },
          { key: "balance", label: "Balance" },
        ],
        rows,
        emphasise: "balance",
      },
    };
  },
};

export const inflation: CalculatorDefinition = {
  id: "inflation",
  inputsTitle: "Cost and inflation",
  fields: [
    {
      kind: "number",
      key: "amount",
      label: "Cost today",
      unit: "money",
      min: 100,
      max: 100000000,
      step: 100,
      default: 100000,
      chips: [10000, 50000, 100000, 1000000],
    },
    {
      kind: "number",
      key: "inflation",
      label: "Inflation (yearly)",
      unit: "percent",
      min: 0,
      max: 20,
      step: 0.5,
      default: 6,
      chips: [3, 4, 5, 6, 7],
    },
    {
      kind: "number",
      key: "years",
      label: "Years from now",
      unit: "years",
      min: 1,
      max: 50,
      step: 1,
      default: 10,
      chips: [5, 10, 20, 30],
    },
  ],
  compute: (values) => {
    const amount = num(values, "amount");
    if (amount <= 0) return needs("an amount");
    const result = inflationImpact({
      amount,
      inflation: num(values, "inflation"),
      years: num(values, "years"),
    });
    const rows = result.rows.map((row) => ({
      label: yearLabel(row.year),
      futureCost: row.futureCost,
      purchasingPower: row.purchasingPower,
    }));
    return {
      headline: {
        label: "It will cost",
        value: result.futureCost,
        format: "money",
      },
      stats: [
        {
          label: "Today's money will buy",
          value: result.purchasingPower,
          format: "money",
        },
        {
          label: "Rise in cost",
          value: result.futureCost - amount,
          format: "money",
        },
      ],
      chart: {
        title: "Cost and buying power",
        description:
          "What today's cost becomes, and what today's money is worth",
        type: "lines",
        series: [
          { key: "futureCost", label: "Future cost" },
          { key: "purchasingPower", label: "Buying power of today's money" },
        ],
        rows,
      },
      table: {
        title: "Year by year",
        rowHeader: "Period",
        columns: [
          { key: "futureCost", label: "Future cost" },
          { key: "purchasingPower", label: "Buying power" },
        ],
        rows,
      },
    };
  },
};
