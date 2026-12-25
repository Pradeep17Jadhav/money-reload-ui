"use client";

import { BarList } from "uireload";
import { formatPaise, formatPercent } from "@/helpers/money";

import styles from "./MutualFunds.module.css";

export type Slice = {
  key: string;
  label: string;
  value: number;
  weightPercent: number;
};

type Props = {
  slices: Slice[];
  /** What the bars compare, for screen readers. */
  label: string;
  testId?: string;
};

/**
 * A ranked list with proportional bars: easier to read than a pie for a handful of slices and
 * fine in both themes. Values are paise. A full bar is 100%, not the largest slice.
 */
const CategoryBars = ({ slices, label, testId }: Props) => (
  <BarList
    data-testid={testId}
    formatValue={formatPaise}
    items={slices.map((slice) => ({
      id: slice.key,
      label: slice.label,
      value: slice.value,
      detail: (
        <span className={styles.barShare}>
          {formatPercent(slice.weightPercent)}
        </span>
      ),
    }))}
    label={label}
    max={slices.reduce(
      (whole, { value, weightPercent }) =>
        weightPercent > 0
          ? Math.max(whole, (value * 100) / weightPercent)
          : whole,
      0,
    )}
    order="none"
    variant="below"
  />
);

export default CategoryBars;
