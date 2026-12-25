"use client";

import { useMemo } from "react";
import { LineChart } from "uireload/components/line-chart";
import { formatPaise, formatPaiseCompact } from "@/helpers/money";
import type { HistoryPoint } from "@/types/PortfolioTypes";

import styles from "./Portfolio.module.css";

/**
 * The portfolio's value each trading day against what it cost and against the same cash flows
 * put into NIFTY 50. Money is paise.
 */
const ValueHistoryChart = ({ points }: { points: HistoryPoint[] }) => {
  const labels = useMemo(
    () => points.map(({ date }) => new Date(date)),
    [points],
  );
  const series = useMemo(
    () => [
      {
        label: "Portfolio value",
        color: "var(--chart-1)",
        values: points.map((point) => point.value),
      },
      {
        label: "Same money in NIFTY 50",
        color: "var(--chart-2)",
        values: points.map((point) => point.benchmark),
      },
      {
        label: "Invested (cost)",
        color: "var(--foreground-caption)",
        dashed: true,
        values: points.map((point) => point.invested),
      },
    ],
    [points],
  );

  return (
    <figure className={styles.chart} data-testid="value-history">
      <LineChart
        formatValue={(value, place) =>
          place === "axis" ? formatPaiseCompact(value) : formatPaise(value)
        }
        label="Portfolio value over time"
        labels={labels}
        locale="en-IN"
        series={series}
        timeZone="UTC"
      />
    </figure>
  );
};

export default ValueHistoryChart;
