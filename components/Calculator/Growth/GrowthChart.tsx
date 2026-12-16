"use client";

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
import type { GrowthRow } from "@/sdk/finance/growth";

import styles from "./Growth.module.css";

type Props = {
  rows: GrowthRow[];
  investedLabel: string;
  gainLabel: string;
};

/** Stacked area: what was paid in, and the gain on top of it, at the end of every year. */
const GrowthChart = ({ rows, investedLabel, gainLabel }: Props) => {
  const { formatAmount } = useCurrency();
  const compact = (value: number) =>
    new Intl.NumberFormat(undefined, {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);

  if (!rows.length) return null;

  const data = rows.map((row) => ({
    label: `Y${row.year}`,
    invested: row.invested,
    gain: Math.max(0, row.gain),
  }));

  return (
    <figure className={styles.chart} data-testid="growth-chart">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
        >
          <defs>
            <linearGradient id="growthGain" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.55} />
              <stop
                offset="100%"
                stopColor="var(--chart-1)"
                stopOpacity={0.08}
              />
            </linearGradient>
            <linearGradient id="growthInvested" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.35} />
              <stop
                offset="100%"
                stopColor="var(--chart-2)"
                stopOpacity={0.06}
              />
            </linearGradient>
          </defs>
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
              formatAmount(value, 0),
              name,
            ]}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--border-color)",
              background: "var(--surface-raised)",
              boxShadow: "var(--shadow-md)",
            }}
          />
          <Area
            type="monotone"
            dataKey="invested"
            name={investedLabel}
            stackId="1"
            stroke="var(--chart-2)"
            strokeWidth={2}
            fill="url(#growthInvested)"
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="gain"
            name={gainLabel}
            stackId="1"
            stroke="var(--chart-1)"
            strokeWidth={2.5}
            fill="url(#growthGain)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </figure>
  );
};

export default GrowthChart;
