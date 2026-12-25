"use client";

import { BarChart } from "uireload/components/bar-chart";
import { LineChart } from "uireload/components/line-chart";
import {
  compactNumber,
  scaleStart,
  SERIES_COLOURS,
} from "@/components/Calculator/Growth/chartFormat";
import { useCurrency } from "@/contexts/currency";
import { formatValue } from "./format";
import type { ChartSpec } from "./types";

import styles from "@/components/Calculator/Growth/Growth.module.css";

/** One chart for every engine calculator: stacked areas, comparison lines or bars per year. */
const ScheduleChart = ({ spec }: { spec: ChartSpec }) => {
  const { formatAmount } = useCurrency();
  if (!spec.rows.length) return null;

  // The series of a chart share one axis, so they share one format.
  const format = spec.series[0]?.format ?? "money";
  const series = spec.series.map(({ key, label }, index) => ({
    id: key,
    label,
    color: SERIES_COLOURS[index % SERIES_COLOURS.length],
    values: spec.rows.map((row) => Number(row[key])),
  }));
  const shared = {
    label: spec.title,
    labels: spec.rows.map((row) => row.label),
    series,
    formatValue: (value: number, place: string) =>
      place === "axis"
        ? compactNumber(value)
        : formatValue(value, format, formatAmount),
  };

  return (
    <figure className={styles.chart} data-testid="schedule-chart">
      {spec.type === "bars" ? (
        <BarChart {...shared} stacked />
      ) : (
        <LineChart
          {...shared}
          min={scaleStart(series)}
          stacked={spec.type === "stacked"}
          type={spec.type === "stacked" ? "area" : "line"}
        />
      )}
    </figure>
  );
};

export default ScheduleChart;
