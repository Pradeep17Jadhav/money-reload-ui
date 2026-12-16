"use client";

import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useCurrency } from "@/contexts/currency";
import { formatValue } from "./format";
import type { ChartSpec } from "./types";

import styles from "@/components/Calculator/Growth/Growth.module.css";

const COLOURS = [
  "var(--chart-2)",
  "var(--chart-1)",
  "var(--chart-3)",
  "var(--chart-4)",
];

const compact = (value: number) =>
  new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

/** One chart for every engine calculator: stacked areas, comparison lines or bars per year. */
const ScheduleChart = ({ spec }: { spec: ChartSpec }) => {
  const { formatAmount } = useCurrency();
  if (!spec.rows.length) return null;

  const formats = Object.fromEntries(
    spec.series.map((s) => [s.label, s.format]),
  );

  return (
    <figure className={styles.chart} data-testid="schedule-chart">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={spec.rows}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 6"
            vertical={false}
            stroke="var(--border-color)"
          />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--foreground-caption)", fontSize: 12 }}
            interval="preserveStartEnd"
          />
          <YAxis
            tickFormatter={compact}
            tickLine={false}
            axisLine={false}
            width={56}
            tick={{ fill: "var(--foreground-caption)", fontSize: 12 }}
          />
          <Tooltip
            formatter={(value: number, name: string) => [
              formatValue(value, formats[name] ?? "money", formatAmount),
              name,
            ]}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--border-color)",
              background: "var(--surface-raised)",
              boxShadow: "var(--shadow-md)",
            }}
          />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          {spec.series.map((series, index) => {
            const colour = COLOURS[index % COLOURS.length];
            if (spec.type === "bars") {
              return (
                <Bar
                  key={series.key}
                  dataKey={series.key}
                  name={series.label}
                  stackId="1"
                  fill={colour}
                  radius={index === spec.series.length - 1 ? [6, 6, 0, 0] : 0}
                  isAnimationActive={false}
                />
              );
            }
            if (spec.type === "lines") {
              return (
                <Line
                  key={series.key}
                  type="monotone"
                  dataKey={series.key}
                  name={series.label}
                  stroke={colour}
                  strokeWidth={2.5}
                  dot={false}
                  isAnimationActive={false}
                />
              );
            }
            return (
              <Area
                key={series.key}
                type="monotone"
                dataKey={series.key}
                name={series.label}
                stackId="1"
                stroke={colour}
                strokeWidth={2}
                fill={colour}
                fillOpacity={0.18}
                isAnimationActive={false}
              />
            );
          })}
        </ComposedChart>
      </ResponsiveContainer>
    </figure>
  );
};

export default ScheduleChart;
