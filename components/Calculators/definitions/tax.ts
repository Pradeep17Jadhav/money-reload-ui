import type { CalculatorDefinition } from "@/components/Calculator/Engine/types";
import { gstBreakdown, hraExemption, type GstMode } from "@/sdk";
import { bool, num, needs } from "./shared";

export const hra: CalculatorDefinition = {
  id: "hra",
  inputsTitle: "Salary and rent",
  inputsSubtitle: "Yearly amounts",
  fields: [
    {
      kind: "number",
      key: "basic",
      label: "Basic salary (yearly)",
      unit: "money",
      min: 0,
      max: 50000000,
      step: 10000,
      default: 600000,
      chips: [300000, 600000, 1000000, 2000000],
      scaleOutsideINR: false,
    },
    {
      kind: "number",
      key: "da",
      label: "Dearness allowance (yearly)",
      unit: "money",
      min: 0,
      max: 20000000,
      step: 10000,
      default: 0,
      chips: [0, 50000, 100000],
      scaleOutsideINR: false,
      hint: "Only the part that counts for retirement benefits",
    },
    {
      kind: "number",
      key: "hra",
      label: "HRA received (yearly)",
      unit: "money",
      min: 0,
      max: 20000000,
      step: 10000,
      default: 300000,
      chips: [120000, 240000, 300000, 600000],
      scaleOutsideINR: false,
    },
    {
      kind: "number",
      key: "rent",
      label: "Rent paid (yearly)",
      unit: "money",
      min: 0,
      max: 20000000,
      step: 10000,
      default: 240000,
      chips: [120000, 180000, 240000, 360000],
      scaleOutsideINR: false,
    },
    {
      kind: "toggle",
      key: "metro",
      label: "I live in a metro city",
      description:
        "Delhi, Mumbai, Kolkata or Chennai: 50% of salary instead of 40%",
      default: true,
    },
  ],
  compute: (values) => {
    if (num(values, "hra") <= 0) return needs("the HRA you receive");
    const result = hraExemption({
      basic: num(values, "basic"),
      da: num(values, "da"),
      hraReceived: num(values, "hra"),
      rentPaid: num(values, "rent"),
      metro: bool(values, "metro"),
    });
    return {
      headline: {
        label: "HRA exempt from tax",
        value: result.exempt,
        format: "money",
      },
      stats: [
        { label: "Taxable HRA", value: result.taxable, format: "money" },
        {
          label: "Exempt each month",
          value: Math.round(result.exempt / 12),
          format: "money",
        },
      ],
      breakdown: {
        title: "Your HRA",
        centerLabel: "HRA",
        parts: [
          { label: "Exempt", value: result.exempt },
          { label: "Taxable", value: result.taxable },
        ],
      },
      details: [
        {
          title: "The least of these is exempt",
          rows: [
            {
              label: "HRA received",
              value: result.limits.hraReceived,
              format: "money",
            },
            {
              label: "Rent paid minus 10% of salary",
              value: result.limits.rentOverTenPercent,
              format: "money",
            },
            {
              label: bool(values, "metro") ? "50% of salary" : "40% of salary",
              value: result.limits.salaryShare,
              format: "money",
            },
          ],
        },
      ],
      notice: {
        tone: "info",
        text: "HRA exemption is available only under the old tax regime. The new regime does not allow it.",
      },
    };
  },
};

export const gst: CalculatorDefinition = {
  id: "gst",
  inputsTitle: "Price and rate",
  fields: [
    {
      kind: "choice",
      key: "mode",
      label: "The amount is",
      options: [
        { label: "Before GST", value: "add" },
        { label: "Including GST", value: "remove" },
      ],
      default: "add",
    },
    {
      kind: "number",
      key: "amount",
      label: "Amount",
      unit: "money",
      min: 1,
      max: 100000000,
      step: 100,
      default: 10000,
      chips: [1000, 10000, 50000, 100000],
      scaleOutsideINR: false,
    },
    {
      kind: "number",
      key: "rate",
      label: "GST rate",
      unit: "percent",
      min: 0,
      max: 40,
      step: 0.25,
      default: 18,
      chips: [3, 5, 18, 40],
      hint: "Main slabs since September 2025: 5%, 18% and 40%",
    },
  ],
  compute: (values) => {
    const amount = num(values, "amount");
    if (amount <= 0) return needs("an amount");
    const mode = (values.mode === "remove" ? "remove" : "add") as GstMode;
    const result = gstBreakdown({ amount, rate: num(values, "rate"), mode });
    return {
      headline:
        mode === "add"
          ? { label: "Price with GST", value: result.gross, format: "money" }
          : { label: "Price before GST", value: result.net, format: "money" },
      stats: [
        { label: "GST", value: result.gst, format: "money" },
        { label: "CGST", value: result.cgst, format: "money" },
        { label: "SGST", value: result.sgst, format: "money" },
      ],
      breakdown: {
        title: "Price split",
        centerLabel: "Total",
        parts: [
          { label: "Price before GST", value: result.net },
          { label: "GST", value: result.gst },
        ],
      },
      details: [
        {
          title: "Breakdown",
          rows: [
            { label: "Price before GST", value: result.net, format: "money" },
            { label: "CGST (half)", value: result.cgst, format: "money" },
            { label: "SGST (half)", value: result.sgst, format: "money" },
            { label: "Price with GST", value: result.gross, format: "money" },
          ],
        },
      ],
      notice: {
        tone: "info",
        text: "Within a state, GST is split equally into CGST and SGST. Between states it is charged as IGST at the full rate.",
      },
    };
  },
};
