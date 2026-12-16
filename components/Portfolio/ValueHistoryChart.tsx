"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatPaise, formatPaiseCompact } from "@/helpers/money";
import { formatDateOnly } from "@/helpers/dates";
import type { HistoryPoint } from "@/types/PortfolioTypes";

import styles from "./Portfolio.module.css";

const SERIES = [
  {
    key: "value",
    label: "Portfolio value",
    color: "var(--chart-1)",
    dash: undefined,
  },
  {
    key: "benchmark",
    label: "Same money in NIFTY 50",
    color: "var(--chart-2)",
    dash: undefined,
  },
  {
    key: "invested",
    label: "Invested (cost)",
    color: "var(--foreground-caption)",
    dash: "4 4",
  },
] as const;

/**
 * The portfolio's value each trading day against what it cost and against the same cash flows
 * put into NIFTY 50. Money is paise.
 */
const ValueHistoryChart = ({ points }: { points: HistoryPoint[] }) => (
  <figure className={styles.chart} data-testid="value-history">
    <ul className={styles.legend}>
      {SERIES.map((series) => (
        <li key={series.key}>
          <span
            className={styles.swatch}
            style={{ background: series.color }}
            aria-hidden="true"
          />
          {series.label}
        </li>
      ))}
    </ul>
    <div className={styles.chartArea}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={points}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 6"
            vertical={false}
            stroke="var(--border-color)"
          />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            minTickGap={48}
            tickFormatter={(value: string) => formatDateOnly(value)}
            tick={{ fill: "var(--foreground-caption)", fontSize: 12 }}
          />
          <YAxis
            tickFormatter={(value: number) => formatPaiseCompact(value)}
            tickLine={false}
            axisLine={false}
            width={64}
            domain={["auto", "auto"]}
            tick={{ fill: "var(--foreground-caption)", fontSize: 12 }}
          />
          <Tooltip
            labelFormatter={(value: string) => formatDateOnly(value)}
            formatter={(value: number, name: string) => [
              formatPaise(value),
              name,
            ]}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--border-color)",
              background: "var(--surface-raised)",
              boxShadow: "var(--shadow-md)",
            }}
          />
          {SERIES.map((series) => (
            <Line
              key={series.key}
              type="monotone"
              dataKey={series.key}
              name={series.label}
              stroke={series.color}
              strokeWidth={series.key === "value" ? 2.25 : 1.5}
              strokeDasharray={series.dash}
              dot={false}
              isAnimationActive={false}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  </figure>
);

export default ValueHistoryChart;
