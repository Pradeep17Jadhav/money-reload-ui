import { formatPaise, formatPercent } from "@/helpers/money";

import styles from "./MutualFunds.module.css";

export type Slice = {
  key: string;
  label: string;
  value: number;
  weightPercent: number;
};

/**
 * A ranked list with proportional bars: easier to read than a pie for a handful of slices and
 * fine in both themes. Values are paise.
 */
const CategoryBars = ({
  slices,
  testId,
}: {
  slices: Slice[];
  testId?: string;
}) => (
  <ul className={styles.bars} data-testid={testId}>
    {slices.map((slice) => (
      <li key={slice.key} className={styles.barRow}>
        <span className={styles.barLabel}>{slice.label}</span>
        <span className={styles.barTrack} aria-hidden="true">
          <span
            className={styles.barFill}
            style={{
              width: `${Math.max(1, Math.min(100, slice.weightPercent))}%`,
            }}
          />
        </span>
        <span className={styles.barValue}>
          {formatPaise(slice.value)}{" "}
          <small>{formatPercent(slice.weightPercent)}</small>
        </span>
      </li>
    ))}
  </ul>
);

export default CategoryBars;
