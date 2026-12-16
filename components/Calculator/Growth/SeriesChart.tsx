"use client";

import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useCurrency } from "@/contexts/currency";

import styles from "./Growth.module.css";

export type ChartSeries = {
  /** The row field this series plots. */
  key: string;
  label: string;
  /** A CSS colour; defaults to the chart palette in order. */
  color?: string;
};

type Props = {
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

const PALETTE = ["var(--chart-2)", "var(--chart-1)", "var(--chart-3)", "var(--chart-4)"];

const compact = (value: number) =>
  new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

/**
 * Area chart over a year-by-year schedule, in money. The growth chart, the loan balance and
 * every quick calculator's chart draw with this one component, so they look alike.
 */
const SeriesChart = ({
  rows,
  xKey,
  xPrefix = "Y",
  series,
  stacked = false,
  testId = "series-chart",
}: Props) => {
  const { formatAmount } = useCurrency();
  const gradientBase = useId().replace(/:/g, "");

  if (!rows.length || !series.length) return null;

  const data = rows.map((row) => ({ ...row, __x: `${xPrefix}${row[xKey]}` }));

  return (
    <figure className={styles.chart} data-testid={testId}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            {series.map((item, index) => {
              const color = item.color ?? PALETTE[index % PALETTE.length];
              return (
                <linearGradient
                  key={item.key}
                  id={`${gradientBase}-${index}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor={color} stopOpacity={0.45} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.06} />
                </linearGradient>
              );
            })}
          </defs>
          <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="var(--border-color)" />
          <XAxis
            dataKey="__x"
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
            formatter={(value: number, name: string) => [formatAmount(value, 0), name]}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--border-color)",
              background: "var(--surface-raised)",
              boxShadow: "var(--shadow-md)",
            }}
          />
          {series.map((item, index) => {
            const color = item.color ?? PALETTE[index % PALETTE.length];
            return (
              <Area
                key={item.key}
                type="monotone"
                dataKey={item.key}
                name={item.label}
                stackId={stacked ? "stack" : undefined}
                stroke={color}
                strokeWidth={2.25}
                fill={`url(#${gradientBase}-${index})`}
                isAnimationActive={false}
              />
            );
          })}
        </AreaChart>
      </ResponsiveContainer>
    </figure>
  );
};

export default SeriesChart;
