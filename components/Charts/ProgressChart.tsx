"use client";

import { PieChart } from "uireload/components/pie-chart";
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

  const totalText = formatAmount(total, 0);

  return (
    <figure className={styles.chart} data-testid={`breakdown-${id}`}>
      <PieChart
        center={
          <span className={styles.center}>
            <span className={styles.centerLabel}>{centerLabel}</span>
            <span
              className={styles.centerValue}
              data-long={totalText.length > 11 || undefined}
            >
              {totalText}
            </span>
          </span>
        }
        classNames={{ legend: styles.legend, root: styles.root }}
        formatValue={(value, share) =>
          `${formatAmount(value, 0)} (${(share * 100).toFixed(1)}%)`
        }
        items={parts.map(({ label, value, fill }) => ({
          label,
          value,
          color: fill,
        }))}
        label={centerLabel}
        size={176}
      />
    </figure>
  );
};

export default ProgressChart;
