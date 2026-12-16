"use client";

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useCurrency } from "@/contexts/currency";
import type { AmortisationRow } from "@/types/Loan/LoanTypes";

import styles from "./Growth.module.css";

type Props = {
  /** The yearly rows of the amortisation schedule (prepayments and edits included). */
  rows: AmortisationRow[];
};

/**
 * The loan year by year: what each year's payments went to (principal vs interest, as
 * stacked bars) and the balance still owed (a line). Read straight off the schedule, so
 * prepayments and manual edits show up here the moment they are made.
 */
const LoanBalanceChart = ({ rows }: Props) => {
  const { formatAmount } = useCurrency();
  const compact = (value: number) =>
    new Intl.NumberFormat(undefined, {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);

  if (!rows.length) return null;

  const data = rows.map((row) => ({
    label: String(row.year),
    principal: Math.round(row.principalPaid + row.prepayments),
    interest: Math.round(row.interestPaid),
    balance: Math.round(row.balance),
  }));

  return (
    <figure className={styles.chart} data-testid="loan-balance-chart">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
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
            yAxisId="pay"
            tickFormatter={compact}
            tickLine={false}
            axisLine={false}
            width={52}
            tick={{ fill: "var(--foreground-caption)", fontSize: 12 }}
          />
          <YAxis
            yAxisId="balance"
            orientation="right"
            tickFormatter={compact}
            tickLine={false}
            axisLine={false}
            width={52}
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
          <Bar
            yAxisId="pay"
            dataKey="principal"
            name="Principal"
            stackId="p"
            fill="var(--chart-1)"
            radius={[0, 0, 0, 0]}
            isAnimationActive={false}
          />
          <Bar
            yAxisId="pay"
            dataKey="interest"
            name="Interest"
            stackId="p"
            fill="var(--chart-3)"
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
          />
          <Line
            yAxisId="balance"
            type="monotone"
            dataKey="balance"
            name="Balance"
            stroke="var(--chart-2)"
            strokeWidth={2.5}
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </figure>
  );
};

export default LoanBalanceChart;
