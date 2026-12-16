import { creditCardPayoff } from "@/sdk/finance/debt";
import {
  GRATUITY_TAX_FREE_LIMIT,
  gratuityAmount,
  gstBreakdown,
  hraExemption,
} from "@/sdk/finance/salary";
import { fail, ok } from "../types";
import type { CalculatorDefinition } from "../types";

export const creditCard: CalculatorDefinition = {
  id: "credit-card-payoff",
  formTitle: "Your card balance",
  defaults: { balance: 100000, apr: 42, payment: 6000 },
  fields: [
    {
      kind: "number",
      key: "balance",
      label: "Outstanding balance",
      format: "amount",
      min: 100,
      max: 100000000,
      step: 100,
      logScale: true,
      chips: [25000, 50000, 100000, 300000],
    },
    {
      kind: "number",
      key: "apr",
      label: "Interest rate (APR)",
      format: "percent",
      min: 0,
      max: 60,
      step: 0.5,
      hint: "Indian cards usually charge 3–3.75% a month: 36–45% a year.",
      chips: [24, 36, 42],
    },
    {
      kind: "number",
      key: "payment",
      label: "Monthly payment",
      format: "amount",
      min: 100,
      max: 100000000,
      step: 100,
      logScale: true,
      chips: [3000, 5000, 10000, 20000],
    },
  ],
  compute: ({ balance, apr, payment }) => {
    const result = creditCardPayoff({ balance, apr, monthlyPayment: payment });
    if (!result.ok) {
      return fail(
        result.reason === "payment_too_low"
          ? `This payment does not cover the interest, so the balance never falls. Pay at least ${result.minimumPayment.toLocaleString("en-IN")} a month.`
          : "Enter a balance, an interest rate and a monthly payment.",
      );
    }
    return ok({
      headline: { label: "Debt-free in", value: result.months, format: "months" },
      stats: [
        { label: "Total interest", value: result.totalInterest, format: "amount" },
        { label: "Total paid", value: result.totalPaid, format: "amount" },
      ],
      notes: [
        "Assumes no new spending on the card. Paying only the minimum due keeps most of the balance accruing interest.",
      ],
      breakdown: {
        title: "Where your payments go",
        centerLabel: "Paid",
        parts: [
          { label: "Balance", value: balance },
          { label: "Interest", value: result.totalInterest, color: "var(--loss)" },
        ],
      },
      details: [
        {
          title: "Payoff",
          items: [
            { label: "Monthly payment", value: payment, format: "amount" },
            { label: "Months to clear", value: result.months, format: "months" },
            {
              label: "Interest as a share of balance",
              value: (result.totalInterest / balance) * 100,
              format: "percent",
              tone: "loss",
            },
          ],
        },
      ],
      chart: {
        title: "Balance over time",
        rows: [{ period: 0, balance }, ...result.yearly],
        xKey: "period",
        series: [{ key: "balance", label: "Balance", color: "var(--chart-3)" }],
      },
      table: {
        title: "Year by year",
        rows: result.yearly,
        periodKey: "period",
        columns: [
          { key: "paid", label: "Paid", format: "amount" },
          { key: "interest", label: "Interest", format: "amount", tone: "loss" },
          { key: "balance", label: "Balance", format: "amount", tone: "value" },
        ],
      },
    });
  },
};

const LIMIT_LABELS = {
  received: "HRA received",
  rentOverTenPercent: "Rent paid minus 10% of basic",
  percentOfBasic: "50% / 40% of basic",
} as const;

export const hra: CalculatorDefinition = {
  id: "hra",
  formTitle: "Your salary and rent (yearly)",
  defaults: { basic: 600000, hra: 240000, rent: 240000, metro: 1 },
  fields: [
    {
      kind: "number",
      key: "basic",
      label: "Basic salary + DA (per year)",
      format: "amount",
      min: 1000,
      max: 100000000,
      step: 1000,
      logScale: true,
      chips: [300000, 600000, 1200000],
    },
    {
      kind: "number",
      key: "hra",
      label: "HRA received (per year)",
      format: "amount",
      min: 0,
      max: 100000000,
      step: 1000,
      chips: [120000, 240000, 480000],
    },
    {
      kind: "number",
      key: "rent",
      label: "Rent paid (per year)",
      format: "amount",
      min: 0,
      max: 100000000,
      step: 1000,
      chips: [120000, 240000, 360000],
    },
    {
      kind: "choice",
      key: "metro",
      label: "City",
      hint: "Metro means Delhi, Mumbai, Kolkata or Chennai.",
      options: [
        { label: "Metro", value: 1 },
        { label: "Non-metro", value: 0 },
      ],
    },
  ],
  compute: ({ basic, hra: received, rent, metro }) => {
    const result = hraExemption({ basic, hraReceived: received, rentPaid: rent, isMetro: metro === 1 });
    if (!result) return fail("Enter your basic salary, HRA and rent.");
    return ok({
      headline: { label: "Exempt HRA", value: result.exempt, format: "amount" },
      stats: [
        { label: "Taxable HRA", value: result.taxable, format: "amount" },
        { label: "Exempt per month", value: result.exempt / 12, format: "amount" },
      ],
      notes: [
        `The exemption is the least of three amounts; here it is set by "${LIMIT_LABELS[result.limitedBy]}". HRA exemption is only available under the old tax regime.`,
      ],
      breakdown: {
        title: "Your HRA",
        centerLabel: "Received",
        parts: [
          { label: "Exempt", value: result.exempt },
          { label: "Taxable", value: result.taxable, color: "var(--chart-3)" },
        ],
      },
      details: [
        {
          title: "The three limits",
          items: [
            { label: LIMIT_LABELS.received, value: result.limits.received, format: "amount" },
            {
              label: LIMIT_LABELS.rentOverTenPercent,
              value: result.limits.rentOverTenPercent,
              format: "amount",
            },
            {
              label: metro === 1 ? "50% of basic (metro)" : "40% of basic (non-metro)",
              value: result.limits.percentOfBasic,
              format: "amount",
            },
          ],
        },
      ],
    });
  },
};

export const gratuity: CalculatorDefinition = {
  id: "gratuity",
  formTitle: "Your service",
  defaults: { salary: 50000, years: 10, months: 0, covered: 1 },
  fields: [
    {
      kind: "number",
      key: "salary",
      label: "Last drawn basic + DA (monthly)",
      format: "amount",
      min: 1000,
      max: 10000000,
      step: 500,
      logScale: true,
      chips: [25000, 50000, 100000],
    },
    {
      kind: "number",
      key: "years",
      label: "Years of service",
      format: "years",
      min: 0,
      max: 50,
      step: 1,
      chips: [5, 10, 20],
    },
    {
      kind: "number",
      key: "months",
      label: "Extra months",
      format: "number",
      min: 0,
      max: 11,
      step: 1,
      hint: "Covered employers round more than 6 months up to a full year.",
    },
    {
      kind: "choice",
      key: "covered",
      label: "Employer covered by the Gratuity Act?",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
  ],
  compute: ({ salary, years, months, covered }) => {
    const result = gratuityAmount({
      monthlySalary: salary,
      years,
      months,
      coveredByAct: covered === 1,
    });
    if (!result) return fail("Enter your salary and years of service.");
    const notes = [
      covered === 1
        ? "Formula: last salary × 15 / 26 × years of service."
        : "Formula: last salary × 15 / 30 × completed years of service.",
      `Gratuity up to ${GRATUITY_TAX_FREE_LIMIT.toLocaleString("en-IN")} is tax free for private-sector employees.`,
    ];
    if (!result.eligible) {
      notes.unshift(
        "Gratuity is normally paid only after 5 years of continuous service (except on death or disability).",
      );
    }
    return ok({
      headline: { label: "Gratuity", value: result.gratuity, format: "amount" },
      stats: [
        { label: "Years counted", value: result.countedYears, format: "years" },
        { label: "Tax free", value: result.taxFree, format: "amount" },
        { label: "Taxable", value: result.taxable, format: "amount" },
      ],
      notes,
    });
  },
};

export const gst: CalculatorDefinition = {
  id: "gst",
  formTitle: "Price and GST",
  defaults: { amount: 10000, rate: 18, mode: 0 },
  fields: [
    {
      kind: "choice",
      key: "mode",
      label: "The amount is",
      options: [
        { label: "Before GST", value: 0 },
        { label: "Including GST", value: 1 },
      ],
    },
    {
      kind: "number",
      key: "amount",
      label: "Amount",
      format: "amount",
      min: 1,
      max: 10000000000,
      step: 1,
      logScale: true,
      chips: [1000, 10000, 100000],
    },
    {
      kind: "number",
      key: "rate",
      label: "GST rate",
      format: "percent",
      min: 0,
      max: 40,
      step: 0.25,
      chips: [5, 18, 40],
    },
  ],
  compute: ({ amount, rate, mode }) => {
    const result = gstBreakdown(amount, rate, mode === 1 ? "remove" : "add");
    if (!result) return fail("Enter an amount and a GST rate.");
    return ok({
      headline: {
        label: mode === 1 ? "Price before GST" : "Price including GST",
        value: mode === 1 ? result.net : result.gross,
        format: "amount",
      },
      stats: [
        { label: "GST", value: result.gst, format: "amount" },
        { label: "CGST", value: result.cgst, format: "amount" },
        { label: "SGST", value: result.sgst, format: "amount" },
      ],
      notes: [
        "Within a state, GST is split equally into CGST and SGST. Across states it is charged as IGST at the full rate.",
      ],
      breakdown: {
        title: "Price breakdown",
        centerLabel: "Total",
        parts: [
          { label: "Net price", value: result.net },
          { label: "GST", value: result.gst, color: "var(--chart-3)" },
        ],
      },
      details: [
        {
          title: "Invoice",
          items: [
            { label: "Net price", value: result.net, format: "amount" },
            { label: `CGST (${rate / 2}%)`, value: result.cgst, format: "amount" },
            { label: `SGST (${rate / 2}%)`, value: result.sgst, format: "amount" },
            { label: "Total", value: result.gross, format: "amount" },
          ],
        },
      ],
    });
  },
};
