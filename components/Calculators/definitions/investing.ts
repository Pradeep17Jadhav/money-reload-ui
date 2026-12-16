import type { CalculatorDefinition } from "@/components/Calculator/Engine/types";
import { cagr, goalPlan, swpSchedule } from "@/sdk";
import { num, bool, needs, yearLabel } from "./shared";

export const goalSip: CalculatorDefinition = {
  id: "goal-sip",
  inputsTitle: "Your goal",
  inputsSubtitle: "What you need, and when",
  fields: [
    {
      kind: "number",
      key: "target",
      label: "Amount needed (today's money)",
      unit: "money",
      min: 10000,
      max: 50000000,
      step: 10000,
      default: 2500000,
      chips: [500000, 1000000, 2500000, 5000000, 10000000],
    },
    {
      kind: "number",
      key: "years",
      label: "Years to the goal",
      unit: "years",
      min: 1,
      max: 40,
      step: 1,
      default: 10,
      chips: [3, 5, 10, 15, 20],
    },
    {
      kind: "number",
      key: "rate",
      label: "Expected return (yearly)",
      unit: "percent",
      min: 1,
      max: 20,
      step: 0.5,
      default: 12,
      chips: [8, 10, 12, 14],
    },
    {
      kind: "toggle",
      key: "adjust",
      label: "Adjust for inflation",
      description: "Grow the target by inflation until the goal year",
      default: true,
    },
    {
      kind: "number",
      key: "inflation",
      label: "Inflation (yearly)",
      unit: "percent",
      min: 0,
      max: 15,
      step: 0.5,
      default: 6,
      chips: [4, 5, 6, 7],
      showWhen: { key: "adjust", equals: true },
    },
  ],
  compute: (values) => {
    const target = num(values, "target");
    const years = num(values, "years");
    if (target <= 0) return needs("the amount you need");
    if (years <= 0) return needs("the years to your goal");
    const inflation = bool(values, "adjust") ? num(values, "inflation") : 0;
    const rate = num(values, "rate");
    const plan = goalPlan({ target, years, rate, inflation });
    const gain = plan.futureTarget - plan.totalSipInvested;
    const rows = Array.from({ length: Math.ceil(years) }, (_, index) => {
      const year = index + 1;
      const months = year * 12;
      const i = Math.pow(1 + rate / 100, 1 / 12) - 1;
      const value =
        i === 0
          ? plan.monthlySip * months
          : plan.monthlySip * ((Math.pow(1 + i, months) - 1) / i) * (1 + i);
      const invested = plan.monthlySip * months;
      return {
        label: yearLabel(year),
        invested: Math.round(invested),
        gain: Math.round(value - invested),
        value: Math.round(value),
      };
    });
    return {
      headline: {
        label: "Monthly SIP needed",
        value: plan.monthlySip,
        format: "money",
      },
      stats: [
        {
          label: "Target in goal year",
          value: plan.futureTarget,
          format: "money",
        },
        {
          label: "Or invest once today",
          value: plan.lumpsumToday,
          format: "money",
        },
      ],
      breakdown: {
        title: "How the goal is reached",
        centerLabel: "Goal",
        parts: [
          { label: "You invest", value: plan.totalSipInvested },
          { label: "Returns", value: Math.max(0, gain) },
        ],
      },
      details: [
        {
          title: "Plan",
          rows: [
            { label: "Target today", value: target, format: "money" },
            { label: "Inflation used", value: inflation, format: "percent" },
            {
              label: "Target in goal year",
              value: plan.futureTarget,
              format: "money",
            },
            {
              label: "Total invested by SIP",
              value: plan.totalSipInvested,
              format: "money",
            },
          ],
        },
      ],
      chart: {
        title: "Your SIP on the way to the goal",
        type: "stacked",
        series: [
          { key: "invested", label: "Invested" },
          { key: "gain", label: "Returns" },
        ],
        rows,
      },
      table: {
        title: "Year by year",
        rowHeader: "Period",
        columns: [
          { key: "invested", label: "Invested" },
          { key: "gain", label: "Returns" },
          { key: "value", label: "Value" },
        ],
        rows,
        emphasise: "value",
      },
    };
  },
};

export const swp: CalculatorDefinition = {
  id: "swp",
  inputsTitle: "Withdrawal plan",
  inputsSubtitle: "A corpus that pays you every month",
  fields: [
    {
      kind: "number",
      key: "corpus",
      label: "Total investment",
      unit: "money",
      min: 10000,
      max: 100000000,
      step: 10000,
      default: 5000000,
      chips: [1000000, 2500000, 5000000, 10000000],
    },
    {
      kind: "number",
      key: "withdrawal",
      label: "Monthly withdrawal",
      unit: "money",
      min: 500,
      max: 1000000,
      step: 500,
      default: 30000,
      chips: [10000, 25000, 50000, 100000],
    },
    {
      kind: "number",
      key: "rate",
      label: "Expected return (yearly)",
      unit: "percent",
      min: 0,
      max: 20,
      step: 0.5,
      default: 8,
      chips: [6, 7, 8, 10],
    },
    {
      kind: "number",
      key: "years",
      label: "Time period (years)",
      unit: "years",
      min: 1,
      max: 40,
      step: 1,
      default: 20,
      chips: [10, 15, 20, 25, 30],
    },
    {
      kind: "number",
      key: "increase",
      label: "Yearly increase in withdrawal",
      unit: "percent",
      min: 0,
      max: 15,
      step: 1,
      default: 0,
      chips: [0, 3, 5, 7],
      hint: "Raise the withdrawal each year to keep up with prices",
    },
  ],
  compute: (values) => {
    const corpus = num(values, "corpus");
    if (corpus <= 0) return needs("the amount invested");
    const result = swpSchedule({
      corpus,
      monthlyWithdrawal: num(values, "withdrawal"),
      rate: num(values, "rate"),
      years: num(values, "years"),
      increasePercent: num(values, "increase"),
    });
    const rows = result.rows.map((row) => ({
      label: yearLabel(row.year),
      withdrawn: row.withdrawn,
      balance: row.balance,
    }));
    return {
      headline: result.depletedInMonth
        ? {
            label: "Money runs out after",
            value: result.depletedInMonth,
            format: "months",
          }
        : {
            label: "Balance left at the end",
            value: result.finalBalance,
            format: "money",
          },
      stats: [
        {
          label: "Total withdrawn",
          value: result.totalWithdrawn,
          format: "money",
        },
        { label: "Invested", value: corpus, format: "money" },
      ],
      notice: result.depletedInMonth
        ? {
            tone: "warning",
            text: "The withdrawals are larger than the corpus can sustain for the whole period. Lower the withdrawal or expect a higher return.",
          }
        : undefined,
      breakdown: {
        title: "Where the money goes",
        centerLabel: "Total",
        parts: [
          { label: "Withdrawn", value: result.totalWithdrawn },
          { label: "Left over", value: result.finalBalance },
        ],
      },
      chart: {
        title: "Balance and withdrawals",
        type: "lines",
        series: [
          { key: "balance", label: "Balance" },
          { key: "withdrawn", label: "Withdrawn so far" },
        ],
        rows,
      },
      table: {
        title: "Year by year",
        rowHeader: "Period",
        columns: [
          { key: "withdrawn", label: "Withdrawn so far" },
          { key: "balance", label: "Balance" },
        ],
        rows,
        emphasise: "balance",
      },
    };
  },
};

export const cagrCalculator: CalculatorDefinition = {
  id: "cagr",
  inputsTitle: "Investment values",
  fields: [
    {
      kind: "number",
      key: "start",
      label: "Initial value",
      unit: "money",
      min: 1000,
      max: 100000000,
      step: 1000,
      default: 100000,
      chips: [50000, 100000, 500000, 1000000],
    },
    {
      kind: "number",
      key: "end",
      label: "Final value",
      unit: "money",
      min: 0,
      max: 500000000,
      step: 1000,
      default: 250000,
      chips: [200000, 500000, 1000000, 2500000],
    },
    {
      kind: "number",
      key: "years",
      label: "Duration (years)",
      unit: "years",
      min: 1,
      max: 50,
      step: 1,
      default: 7,
      chips: [3, 5, 7, 10],
    },
  ],
  compute: (values) => {
    const start = num(values, "start");
    const end = num(values, "end");
    const years = num(values, "years");
    const rate = cagr({ startValue: start, endValue: end, years });
    if (rate === null)
      return needs("an initial value and a duration above zero");
    const absolute = ((end - start) / start) * 100;
    const rows = Array.from({ length: Math.ceil(years) }, (_, index) => ({
      label: yearLabel(index + 1),
      value: Math.round(
        start * Math.pow(1 + rate / 100, Math.min(index + 1, years)),
      ),
    }));
    return {
      headline: { label: "CAGR", value: rate, format: "percent" },
      stats: [
        { label: "Absolute return", value: absolute, format: "percent" },
        { label: "Gain", value: end - start, format: "money" },
        { label: "Money multiplied", value: `${(end / start).toFixed(2)}×` },
      ],
      details: [
        {
          title: "Summary",
          rows: [
            { label: "Initial value", value: start, format: "money" },
            { label: "Final value", value: end, format: "money" },
            { label: "Duration", value: years, format: "years" },
            {
              label: "Growth each year",
              value: rate,
              format: "percent",
              tone: rate >= 0 ? "gain" : "loss",
            },
          ],
        },
      ],
      chart: {
        title: "Value at a steady CAGR",
        description: "The smooth path that ends at the same value",
        type: "stacked",
        series: [{ key: "value", label: "Value" }],
        rows,
      },
    };
  },
};
