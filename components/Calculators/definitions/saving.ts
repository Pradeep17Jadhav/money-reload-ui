import type { CalculatorDefinition } from "@/components/Calculator/Engine/types";
import { PPF_RULES, SSY_RULES, ppfSchedule, ssySchedule } from "@/sdk";
import { num, needs, yearLabel } from "./shared";

export const ppf: CalculatorDefinition = {
  id: "ppf",
  inputsTitle: "PPF details",
  inputsSubtitle: "Deposits made at the start of each financial year",
  fields: [
    {
      kind: "number",
      key: "deposit",
      label: "Yearly deposit",
      unit: "money",
      min: PPF_RULES.minDeposit,
      max: PPF_RULES.maxDeposit,
      step: 500,
      default: 150000,
      chips: [25000, 50000, 100000, 150000],
      scaleOutsideINR: false,
      hint: "₹500 to ₹1.5 lakh a year",
    },
    {
      kind: "number",
      key: "rate",
      label: "Interest rate",
      unit: "percent",
      min: 5,
      max: 10,
      step: 0.1,
      default: 7.1,
      chips: [7.1, 7.5, 8],
      hint: "7.1% for October to December 2026",
    },
    {
      kind: "number",
      key: "years",
      label: "Duration (years)",
      unit: "years",
      min: 15,
      max: 50,
      step: 5,
      default: 15,
      chips: [15, 20, 25, 30],
      hint: "15 years, then extend in blocks of 5",
    },
  ],
  compute: (values) => {
    const deposit = Math.min(num(values, "deposit"), PPF_RULES.maxDeposit);
    if (deposit <= 0) return needs("a yearly deposit");
    const years = Math.max(
      PPF_RULES.baseYears,
      Math.round(num(values, "years")),
    );
    const schedule = ppfSchedule({
      yearlyDeposit: deposit,
      rate: num(values, "rate"),
      years,
    });
    const last = schedule[schedule.length - 1];
    const rows = schedule.map((row) => ({
      label: yearLabel(row.year),
      deposited: row.deposited,
      interest: row.interest,
      balance: row.balance,
    }));
    return {
      headline: {
        label: "Maturity value",
        value: last.balance,
        format: "money",
      },
      stats: [
        { label: "Total deposited", value: last.deposited, format: "money" },
        { label: "Total interest", value: last.interest, format: "money" },
      ],
      notice:
        num(values, "deposit") > PPF_RULES.maxDeposit
          ? {
              tone: "warning",
              text: "PPF accepts at most ₹1.5 lakh a year, so the deposit is capped at that.",
            }
          : {
              tone: "info",
              text: "PPF interest and maturity are tax-free, and deposits qualify for Section 80C under the old regime.",
            },
      breakdown: {
        title: "What makes up the maturity value",
        centerLabel: "Maturity",
        parts: [
          { label: "Deposited", value: last.deposited },
          { label: "Interest", value: last.interest },
        ],
      },
      chart: {
        title: "Growth over time",
        type: "stacked",
        series: [
          { key: "deposited", label: "Deposited" },
          { key: "interest", label: "Interest" },
        ],
        rows,
      },
      table: {
        title: "Year by year",
        rowHeader: "Period",
        columns: [
          { key: "deposited", label: "Deposited" },
          { key: "interest", label: "Interest" },
          { key: "balance", label: "Balance" },
        ],
        rows,
        emphasise: "balance",
      },
    };
  },
};

export const ssy: CalculatorDefinition = {
  id: "ssy",
  inputsTitle: "Sukanya Samriddhi details",
  inputsSubtitle: "Deposits for 15 years, maturity after 21",
  fields: [
    {
      kind: "number",
      key: "deposit",
      label: "Yearly deposit",
      unit: "money",
      min: SSY_RULES.minDeposit,
      max: SSY_RULES.maxDeposit,
      step: 250,
      default: 100000,
      chips: [12000, 50000, 100000, 150000],
      scaleOutsideINR: false,
      hint: "₹250 to ₹1.5 lakh a year",
    },
    {
      kind: "number",
      key: "age",
      label: "Daughter's age at opening",
      unit: "age",
      min: 0,
      max: SSY_RULES.maxOpeningAge,
      step: 1,
      default: 2,
      chips: [0, 2, 5, 8, 10],
      hint: "The account can be opened until she turns 10",
    },
    {
      kind: "number",
      key: "rate",
      label: "Interest rate",
      unit: "percent",
      min: 6,
      max: 10,
      step: 0.1,
      default: 8.2,
      chips: [8, 8.2, 8.5],
      hint: "8.2% for October to December 2026",
    },
  ],
  compute: (values) => {
    const deposit = Math.min(num(values, "deposit"), SSY_RULES.maxDeposit);
    if (deposit <= 0) return needs("a yearly deposit");
    const age = Math.round(num(values, "age"));
    const schedule = ssySchedule({
      yearlyDeposit: deposit,
      rate: num(values, "rate"),
    });
    const last = schedule[schedule.length - 1];
    const rows = schedule.map((row) => ({
      label: yearLabel(row.year),
      deposited: row.deposited,
      interest: row.interest,
      balance: row.balance,
    }));
    return {
      headline: {
        label: "Maturity value",
        value: last.balance,
        format: "money",
      },
      stats: [
        { label: "Total deposited", value: last.deposited, format: "money" },
        { label: "Total interest", value: last.interest, format: "money" },
        {
          label: "Matures when she is",
          value: `${age + SSY_RULES.maturityYears} years old`,
        },
      ],
      notice:
        age > SSY_RULES.maxOpeningAge
          ? {
              tone: "warning",
              text: "An SSY account can only be opened for a girl under 10.",
            }
          : {
              tone: "info",
              text: "Interest and maturity are tax-free. Up to 50% can be withdrawn for her education once she turns 18.",
            },
      breakdown: {
        title: "What makes up the maturity value",
        centerLabel: "Maturity",
        parts: [
          { label: "Deposited", value: last.deposited },
          { label: "Interest", value: last.interest },
        ],
      },
      chart: {
        title: "Growth over 21 years",
        description: "Deposits stop after year 15; interest keeps compounding",
        type: "stacked",
        series: [
          { key: "deposited", label: "Deposited" },
          { key: "interest", label: "Interest" },
        ],
        rows,
      },
      table: {
        title: "Year by year",
        rowHeader: "Period",
        columns: [
          { key: "deposited", label: "Deposited" },
          { key: "interest", label: "Interest" },
          { key: "balance", label: "Balance" },
        ],
        rows,
        emphasise: "balance",
      },
    };
  },
};
