"use client";

import { LineChart } from "uireload/components/line-chart";
import { useCurrency } from "@/contexts/currency";
import { compactNumber, scaleStart, SERIES_COLOURS } from "./chartFormat";

import styles from "./Growth.module.css";

export type ChartSeries = {
  /** The row field this series plots. */
  key: string;
  label: string;
  /** A CSS colour; defaults to the chart palette in order. */
  color?: string;
};

type Props = {
  /** What the chart shows, for screen readers. */
  label: string;
  rows: Record<string, number>[];
  /** Field that numbers the x axis, e.g. `year`. */
  xKey: string;
  /** Prefix for x labels: "Y" gives Y1, Y2… */
  xPrefix?: string;
  series: ChartSeries[];
  /** Stack the areas (parts of one total) instead of overlaying them. */
  stacked?: boolean;
  testId?: string;
};

/**
 * Area chart over a year-by-year schedule, in money. The growth chart, the loan balance and
 * every quick calculator's chart draw with this one component, so they look alike.
 */
const SeriesChart = ({
  label,
  rows,
  xKey,
  xPrefix = "Y",
  series,
  stacked = false,
  testId = "series-chart",
}: Props) => {
  const { formatAmount } = useCurrency();
  if (!rows.length || !series.length) return null;

  const lines = series.map((item, index) => ({
    id: item.key,
    label: item.label,
    color: item.color ?? SERIES_COLOURS[index % SERIES_COLOURS.length],
    values: rows.map((row) => row[item.key]),
  }));

  return (
    <figure className={styles.chart} data-testid={testId}>
      <LineChart
        formatValue={(value, place) =>
          place === "axis" ? compactNumber(value) : formatAmount(value, 0)
        }
        label={label}
        labels={rows.map((row) => `${xPrefix}${row[xKey]}`)}
        min={scaleStart(lines)}
        series={lines}
        stacked={stacked}
        type="area"
      />
    </figure>
  );
};

export default SeriesChart;
