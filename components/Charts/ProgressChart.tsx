"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useCurrency } from "@/contexts/currency";

import styles from "./ProgressChart.module.css";

export type BarData = {
  label: string;
  fill: string;
  value: number;
};

type Props = {
  id: string;
  barsData: BarData[];
  show?: boolean;
  /** Text in the middle of the ring. Defaults to the total. */
  centerLabel?: string;
};

/**
 * How a total splits into its parts, as a donut with a legend that lists each part's
 * value and share. Used by every calculator summary (principal vs interest, invested vs
 * returns, tax by slab).
 */
const ProgressChart = ({
  id,
  barsData,
  show = true,
  centerLabel = "Total",
}: Props) => {
  const { formatAmount } = useCurrency();
  const parts = barsData.filter((part) => part.value > 0);
  const total = parts.reduce((sum, { value }) => sum + value, 0);

  if (!show || total <= 0) {
    return null;
  }

  return (
    <div className={styles.wrap}>
      <figure className={styles.chart} data-testid={`breakdown-${id}`}>
        <div className={styles.ring}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={parts}
                dataKey="value"
                nameKey="label"
                innerRadius="68%"
                outerRadius="100%"
                paddingAngle={parts.length > 1 ? 2 : 0}
                cornerRadius={6}
                stroke="none"
                isAnimationActive={false}
              >
                {parts.map((part) => (
                  <Cell key={part.label} fill={part.fill} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number, name: string) => [
                  formatAmount(value),
                  name,
                ]}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid var(--border-color)",
                  background: "var(--surface-raised)",
                  boxShadow: "var(--shadow-md)",
                  fontSize: 13,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className={styles.center} aria-hidden="true">
            <span className={styles.centerLabel}>{centerLabel}</span>
            <span className={styles.centerValue}>{formatAmount(total, 0)}</span>
          </div>
        </div>

        <ul className={styles.legend}>
          {parts.map((part) => (
            <li key={part.label} className={styles.legendItem}>
              <span
                className={styles.swatch}
                style={{ background: part.fill }}
              />
              <span className={styles.legendLabel}>{part.label}</span>
              <span className={styles.legendValue}>
                {formatAmount(part.value, 0)}
              </span>
              <span className={styles.legendShare}>
                {((part.value / total) * 100).toFixed(1)}%
              </span>
            </li>
          ))}
        </ul>
      </figure>
    </div>
  );
};

export default ProgressChart;
