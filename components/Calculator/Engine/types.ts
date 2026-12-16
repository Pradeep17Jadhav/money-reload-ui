/**
 * The declarative calculator engine: a calculator is a list of fields and a pure `compute`
 * that turns their values into a result. The engine draws the form, the headline, the
 * breakdown, a chart and a year-by-year table from that result, in the shared Workbench.
 */

export type ValueFormat =
  | "money"
  | "percent"
  | "years"
  | "months"
  | "number"
  | "text";

type FieldBase = {
  key: string;
  label: string;
  /** A short helper line under the field. */
  hint?: string;
  /** Hide this field unless another field (a toggle or choice) has this value. */
  showWhen?: { key: string; equals: boolean | string };
};

export type NumberField = FieldBase & {
  kind: "number";
  unit: "money" | "percent" | "years" | "age" | "count";
  min: number;
  max: number;
  step: number;
  default: number;
  chips?: number[];
  /**
   * Money amounts are written in rupees. Outside INR they are scaled to a sensible size,
   * unless the calculator only makes sense in rupees (PPF, EPF, HRA and the like).
   */
  scaleOutsideINR?: boolean;
};

export type ToggleField = FieldBase & {
  kind: "toggle";
  description?: string;
  default: boolean;
};

export type ChoiceField = FieldBase & {
  kind: "choice";
  options: { label: string; value: string }[];
  default: string;
};

export type FieldDef = NumberField | ToggleField | ChoiceField;

export type FieldValues = Record<string, number | boolean | string>;

export type ResultValue = {
  label: string;
  value: number | string;
  format?: ValueFormat;
  /** Draws the value in the gain (green) or loss (red) colour. */
  tone?: "gain" | "loss";
};

/** One point of a chart or one table row: a label plus numeric values keyed by series. */
export type ScheduleRow = { label: string } & Record<string, number | string>;

export type SeriesDef = {
  key: string;
  label: string;
  format?: ValueFormat;
};

export type ChartSpec = {
  title: string;
  description?: string;
  /** "stacked" areas add up to a total; "lines" compare paths; "bars" for per-year values. */
  type: "stacked" | "lines" | "bars";
  series: SeriesDef[];
  rows: ScheduleRow[];
};

export type TableSpec = {
  title: string;
  /** The first column's heading, e.g. "Year" or "Age". */
  rowHeader: string;
  columns: SeriesDef[];
  rows: ScheduleRow[];
  /** The column drawn as the emphasised total. */
  emphasise?: string;
};

export type CalcResult = {
  headline: ResultValue;
  /** Figures shown on the headline banner. */
  stats?: ResultValue[];
  /** A donut of how the headline splits. */
  breakdown?: {
    title: string;
    centerLabel?: string;
    parts: { label: string; value: number }[];
  };
  /** Labelled figures beside the breakdown, in titled groups. */
  details?: { title: string; rows: ResultValue[] }[];
  chart?: ChartSpec;
  table?: TableSpec;
  /** A sentence that qualifies the answer (an assumption, a cap, a warning). */
  notice?: { tone: "info" | "warning"; text: string };
};

export type CalculatorDefinition = {
  id: string;
  /** The title of the inputs card. */
  inputsTitle: string;
  inputsSubtitle?: string;
  fields: FieldDef[];
  /** Null when the inputs cannot produce an answer; the notice then explains. */
  compute: (values: FieldValues) => CalcResult | { error: string };
};
