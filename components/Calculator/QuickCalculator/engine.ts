import type {
  CalcOutcome,
  CalculatorDefinition,
  Field,
  NumberField,
  ValueFormat,
  Values,
} from "./types";

/**
 * The framework-free half of the quick calculators: parsing what was typed, validating it
 * against the definition and formatting numbers for display. Kept out of the component so
 * it can be unit-tested without rendering.
 */

/** Raw text per field, as typed. Toggles and choices hold "0"/"1" or the option value. */
export type RawValues = Record<string, string>;

export const toRaw = (values: Values): RawValues =>
  Object.fromEntries(Object.entries(values).map(([key, value]) => [key, String(value)]));

/** Strips grouping and stray characters; keeps one decimal point when the field allows it. */
export const sanitiseInput = (text: string, allowDecimal: boolean): string => {
  const cleaned = text.replace(allowDecimal ? /[^0-9.]/g : /[^0-9]/g, "");
  if (!allowDecimal) return cleaned.replace(/^0+(?=\d)/, "");
  const [whole, ...rest] = cleaned.split(".");
  return rest.length ? `${whole}.${rest.join("").slice(0, 2)}` : whole;
};

export const allowsDecimal = (field: NumberField) =>
  field.format === "percent" || field.step < 1;

export const parseValues = (raw: RawValues): Values =>
  Object.fromEntries(
    Object.entries(raw).map(([key, text]) => [key, parseFloat(text) || 0]),
  );

export const isVisible = (field: Field, values: Values) =>
  !field.visible || field.visible(values);

const describeLimit = (field: NumberField, value: number) =>
  field.format === "amount"
    ? Math.round(value).toLocaleString("en-IN")
    : field.format === "percent"
      ? `${value}%`
      : `${value}`;

/** The first visible number field outside its range, as a message, or null if all fit. */
export const validate = (definition: CalculatorDefinition, raw: RawValues): string | null => {
  const values = parseValues(raw);
  for (const field of definition.fields) {
    if (field.kind !== "number" || !isVisible(field, values)) continue;
    const text = raw[field.key] ?? "";
    const value = values[field.key];
    if (text.trim() === "" || value < field.min || value > field.max) {
      return `${field.label} should be between ${describeLimit(field, field.min)} and ${describeLimit(field, field.max)}.`;
    }
  }
  return null;
};

/** Validates, then computes. Never throws: a broken input becomes a message. */
export const run = (definition: CalculatorDefinition, raw: RawValues): CalcOutcome => {
  const problem = validate(definition, raw);
  if (problem) return { ok: false, message: problem };
  try {
    return definition.compute(parseValues(raw));
  } catch {
    return { ok: false, message: "These values cannot be calculated. Try different ones." };
  }
};

/** Years and months from a month count: "12 yrs 4 mos". */
export const formatMonths = (months: number): string => {
  const total = Math.round(months);
  const years = Math.floor(total / 12);
  const rest = total % 12;
  const parts = [
    years ? `${years} ${years === 1 ? "yr" : "yrs"}` : "",
    rest ? `${rest} ${rest === 1 ? "mo" : "mos"}` : "",
  ].filter(Boolean);
  return parts.length ? parts.join(" ") : "0 mos";
};

export const formatValue = (
  value: number,
  format: ValueFormat,
  formatAmount: (amount: number, decimals?: number) => string,
): string => {
  if (!Number.isFinite(value)) return "—";
  switch (format) {
    case "amount":
      return formatAmount(Math.round(value), 0);
    case "percent":
      return `${value.toFixed(2)}%`;
    case "years":
      return `${Math.round(value * 10) / 10} ${value === 1 ? "year" : "years"}`;
    case "months":
      return formatMonths(value);
    case "multiple":
      return `${value.toFixed(2)}×`;
    default:
      return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
  }
};

/** Rounds a slider position to a tidy amount: 2 significant figures, at least 100s. */
export const tidyAmount = (value: number): number => {
  if (value < 1000) return Math.round(value / 10) * 10;
  const magnitude = Math.pow(10, Math.floor(Math.log10(value)) - 1);
  return Math.round(value / magnitude) * magnitude;
};
