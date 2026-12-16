import { ReactNode, Ref } from "react";
import { amountInWords } from "@/helpers/words";
import { useCurrency } from "@/contexts/currency";

import styles from "./AmountBanner.module.css";

export type BannerStat = {
  label: string;
  value: string;
};

type Props = {
  amount: number;
  /** What the amount is, e.g. "EMI" or "Maturity amount". */
  prefix?: string;
  /** Small figures shown under the headline, e.g. invested and returns. */
  stats?: BannerStat[];
  /**
   * Shown in place of the formatted amount, for a headline that is not money
   * (a rate, a duration). The amount in words is then left out unless `caption` is given.
   */
  display?: string;
  /** A line under the headline, in place of the amount in words. */
  caption?: string;
  /** Extra content under the stats, such as a note. */
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
};

/** The headline result of a calculator: one big figure on the brand gradient. */
const AmountBanner = ({
  amount,
  ref,
  prefix,
  stats,
  display,
  caption,
  children,
}: Props) => {
  const { formatAmount, currency } = useCurrency();
  const label = prefix?.trim();

  return (
    <div className={styles.banner} ref={ref} aria-live="polite">
      {label && <span className={styles.prefix}>{label}</span>}
      <div className={styles.amount}>
        <span>{display ?? formatAmount(amount)}</span>
      </div>
      {caption ? (
        <div className={styles.caption}>{caption}</div>
      ) : (
        !display &&
        !!amount && (
          <div className={styles.caption}>
            {amountInWords(parseFloat(amount.toFixed(2)), currency)}
          </div>
        )
      )}
      {!!stats?.length && (
        <dl className={styles.stats}>
          {stats.map((stat) => (
            <div key={stat.label} className={styles.stat}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </div>
  );
};

export default AmountBanner;
