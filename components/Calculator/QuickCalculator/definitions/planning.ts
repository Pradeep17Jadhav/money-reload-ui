import { futureCost, goalPlan, inflationSchedule } from "@/sdk/finance/planning";
import { fail, ok } from "../types";
import type { CalculatorDefinition } from "../types";

export const goal: CalculatorDefinition = {
  id: "goal",
  formTitle: "Your goal",
  defaults: { goalToday: 2500000, years: 10, inflation: 6, rate: 12, savings: 0 },
  fields: [
    {
      kind: "number",
      key: "goalToday",
      label: "Goal amount in today's money",
      format: "amount",
      min: 10000,
      max: 1000000000,
      step: 10000,
      logScale: true,
      hint: "What it would cost if you bought it today.",
      chips: [500000, 2500000, 10000000],
    },
    {
      kind: "number",
      key: "years",
      label: "Years to goal",
      format: "years",
      min: 1,
      max: 50,
      step: 1,
      chips: [3, 5, 10, 15],
    },
    {
      kind: "number",
      key: "savings",
      label: "Already saved for it",
      format: "amount",
      min: 0,
      max: 1000000000,
      step: 1000,
      chips: [0, 100000, 500000],
    },
    {
      kind: "number",
      key: "inflation",
      label: "Expected inflation (p.a.)",
      format: "percent",
      min: 0,
      max: 20,
      step: 0.5,
      chips: [5, 6, 8],
    },
    {
      kind: "number",
      key: "rate",
      label: "Expected return (p.a.)",
      format: "percent",
      min: 1,
      max: 25,
      step: 0.5,
      chips: [8, 10, 12],
    },
  ],
  compute: ({ goalToday, years, inflation, rate, savings }) => {
    const plan = goalPlan({ goalToday, years, inflation, rate, currentSavings: savings });
    if (!plan) return fail("Enter a goal amount and the years until you need it.");
    const sipReturns = Math.max(0, plan.futureGoal - plan.savingsGrown - plan.totalSipInvested);
    return ok({
      headline: {
        label: "Monthly SIP needed",
        value: plan.monthlySip,
        format: "amount",
        caption:
          plan.monthlySip === 0
            ? "What you have saved already covers this goal."
            : undefined,
      },
      stats: [
        { label: "Goal on the day", value: plan.futureGoal, format: "amount" },
        { label: "Or invest once today", value: plan.lumpsumToday, format: "amount" },
        { label: "Total SIP invested", value: plan.totalSipInvested, format: "amount" },
      ],
      breakdown: {
        title: "How the goal is reached",
        centerLabel: "Goal",
        parts: [
          { label: "Savings grown", value: Math.min(plan.savingsGrown, plan.futureGoal) },
          { label: "SIP invested", value: plan.totalSipInvested },
          { label: "Returns on SIP", value: sipReturns },
        ],
      },
      details: [
        {
          title: "Your goal",
          items: [
            { label: "Cost today", value: goalToday, format: "amount" },
            { label: `Cost in ${years} years`, value: plan.futureGoal, format: "amount" },
            {
              label: "Added by inflation",
              value: plan.futureGoal - goalToday,
              format: "amount",
              tone: "loss",
            },
          ],
        },
      ],
    });
  },
};

export const inflation: CalculatorDefinition = {
  id: "inflation",
  formTitle: "Inflation",
  defaults: { amount: 100000, rate: 6, years: 10 },
  fields: [
    {
      kind: "number",
      key: "amount",
      label: "Amount today",
      format: "amount",
      min: 100,
      max: 1000000000,
      step: 100,
      logScale: true,
      chips: [10000, 100000, 1000000],
    },
    {
      kind: "number",
      key: "rate",
      label: "Inflation rate (p.a.)",
      format: "percent",
      min: 0.1,
      max: 30,
      step: 0.1,
      chips: [4, 6, 8],
    },
    {
      kind: "number",
      key: "years",
      label: "Years",
      format: "years",
      min: 1,
      max: 60,
      step: 1,
      chips: [5, 10, 20, 30],
    },
  ],
  compute: ({ amount, rate, years }) => {
    const rows = inflationSchedule(amount, rate, years);
    if (!rows.length) return fail("Enter an amount, a rate and the number of years.");
    const cost = futureCost(amount, rate, years);
    const worth = rows[rows.length - 1].purchasingPower;
    return ok({
      headline: {
        label: `What costs this much today will cost in ${years} years`,
        value: cost,
        format: "amount",
      },
      stats: [
        { label: "Rise in cost", value: cost - amount, format: "amount" },
        { label: "Today's money will buy", value: worth, format: "amount" },
        { label: "Purchasing power lost", value: (1 - worth / amount) * 100, format: "percent" },
      ],
      chart: {
        title: "Cost and purchasing power",
        subtitle: "The rising price of today's basket, and what today's money is worth",
        rows,
        xKey: "year",
        series: [
          { key: "cost", label: "Future cost", color: "var(--chart-3)" },
          { key: "purchasingPower", label: "Value of today's money", color: "var(--chart-1)" },
        ],
      },
      table: {
        title: "Year by year",
        rows,
        periodKey: "year",
        columns: [
          { key: "cost", label: "Future cost", format: "amount", tone: "loss" },
          { key: "purchasingPower", label: "Value of today's money", format: "amount", tone: "value" },
        ],
      },
    });
  },
};
