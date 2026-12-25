/** A short figure for the axis of a chart: "1.2M". */
export const compactNumber = (value: number) =>
  new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

/** The colours of a chart's series, in order. */
export const SERIES_COLOURS = [
  "var(--chart-2)",
  "var(--chart-1)",
  "var(--chart-3)",
  "var(--chart-4)",
];

/** Money is read from 0, unless something goes below it. */
export const scaleStart = (series: { values: readonly number[] }[]) =>
  series.some(({ values }) => values.some((value) => value < 0))
    ? undefined
    : 0;
