import type { ValueFormat } from "./types";

/** "2 yrs 3 mos" from a month count. */
export const formatDuration = (months: number): string => {
  const whole = Math.round(months);
  const years = Math.floor(whole / 12);
  const rest = whole % 12;
  const parts = [];
  if (years) parts.push(`${years} ${years === 1 ? "yr" : "yrs"}`);
  if (rest || !years) parts.push(`${rest} ${rest === 1 ? "mo" : "mos"}`);
  return parts.join(" ");
};

export const formatValue = (
  value: number | string,
  format: ValueFormat | undefined,
  formatAmount: (amount: number, decimals?: number) => string,
): string => {
  if (typeof value === "string") return value;
  switch (format) {
    case "money":
      return formatAmount(
        value,
        Math.abs(value) < 100 && value % 1 !== 0 ? 2 : 0,
      );
    case "percent":
      return `${value.toFixed(2).replace(/\.?0+$/, "")}%`;
    case "years":
      return `${value} ${value === 1 ? "year" : "years"}`;
    case "months":
      return formatDuration(value);
    case "number":
      return value.toLocaleString();
    default:
      return String(value);
  }
};

/** Rounds to two significant figures, so scaled defaults read as round numbers. */
export const roundNice = (value: number): number => {
  if (value <= 0) return 0;
  const magnitude = Math.pow(10, Math.floor(Math.log10(value)) - 1);
  return Math.round(value / magnitude) * magnitude;
};

/** Rupee amounts are written for India; elsewhere they are shrunk to a similar scale. */
export const OUTSIDE_INR_FACTOR = 1 / 50;
