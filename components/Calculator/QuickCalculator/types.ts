/**
 * The shape of a "quick" calculator: a declarative form plus a pure `compute` that turns
 * the form's values into results. The `QuickCalculator` component renders any definition,
 * so a new calculator is a definition file and a page, with no new UI code.
 */

export type Values = Record<string, number>;

/** How a number is shown in the results. */
export type ValueFormat =
  | "amount"
  | "percent"
  | "years"
  | "months"
  | "number"
  | "multiple";

type FieldBase = {
  key: string;
  label: string;
  /** A short helper line under the input. */
  hint?: string;
  /** Hide the field unless this returns true for the current values. */
  visible?: (values: Values) => boolean;
};

export type NumberField = FieldBase & {
  kind: "number";
  /** `amount` shows the currency and groups digits; `percent` adds a % sign. */
  format: "amount" | "percent" | "years" | "number";
  min: number;
  max: number;
  step: number;
  /** Quick-pick values under the slider. */
  chips?: number[];
  /** A log slider, for amounts that span several orders of magnitude. */
  logScale?: boolean;
  placeholder?: string;
};

export type ChoiceField = FieldBase & {
  kind: "choice";
  options: { label: string; value: number }[];
};

export type ToggleField = FieldBase & {
  kind: "toggle";
  description?: string;
};

export type Field = NumberField | ChoiceField | ToggleField;

export type Figure = {
  label: string;
  value: number;
  format: ValueFormat;
  tone?: "profit" | "loss";
};

export type BreakdownPart = { label: string; value: number; color?: string };

export type ChartSpec = {
  title: string;
  subtitle?: string;
  rows: Record<string, number>[];
  xKey: string;
  series: { key: string; label: string; color?: string }[];
  stacked?: boolean;
};

export type TableSpec = {
  title: string;
  subtitle?: string;
  rows: Record<string, number>[];
  /** The field that numbers each row (a year). */
  periodKey: string;
  periodLabel?: string;
  columns: {
    key: string;
    label: string;
    format: ValueFormat;
    tone?: "gain" | "loss" | "value";
  }[];
};

export type CalcResult = {
  headline: Figure & { caption?: string };
  /** Small figures under the headline. */
  stats?: Figure[];
  /** A donut of the parts that make up the headline. */
  breakdown?: { title: string; subtitle?: string; centerLabel: string; parts: BreakdownPart[] };
  /** Labelled lists of figures. */
  details?: { title: string; items: Figure[] }[];
  chart?: ChartSpec;
  table?: TableSpec;
  /** Plain-language notes: caveats, warnings, what drove the answer. */
  notes?: string[];
};

export type CalcOutcome = { ok: true; result: CalcResult } | { ok: false; message: string };

export type CalculatorDefinition = {
  id: string;
  /** Heading over the form. */
  formTitle: string;
  fields: Field[];
  defaults: Values;
  compute: (values: Values) => CalcOutcome;
};

export const ok = (result: CalcResult): CalcOutcome => ({ ok: true, result });
export const fail = (message: string): CalcOutcome => ({ ok: false, message });
