"use client";

import type { ReactNode, Ref } from "react";
import HeroPanel from "@/components/Common/HeroPanel/HeroPanel";
import { amountInWords } from "@/helpers/words";
import { useCurrency } from "@/contexts/currency";

import styles from "./AmountBanner.module.css";

export type BannerStat = {
  label: string;
  value: string;
};

type Props = {
  amount?: number;
  /** What the amount is, e.g. "EMI" or "Maturity amount". */
  prefix?: string;
  /** What the amount was before it changed. Struck through beside the new one. */
  previousAmount?: number;
  /** Says what `previousAmount` is, e.g. "Original EMI". */
  previousLabel?: string;
  /** Small figures shown under the headline, e.g. invested and returns. */
  stats?: BannerStat[];
  /**
   * Shown in place of the formatted amount, for a headline that is not money
   * (a rate, a duration). The amount in words is then left out unless `caption` is given.
   */
  display?: string;
  /** A line under the headline, in place of the amount in words. */
  caption?: string;
  /** Extra content under the headline, such as a note. */
  children?: ReactNode;
  testId?: string;
  ref?: Ref<HTMLDivElement>;
};

/** The headline result of a calculator: one big figure on the brand gradient. */
const AmountBanner = ({
  amount = 0,
  ref,
  prefix,
  previousAmount,
  previousLabel = "Before",
  stats,
  display,
  caption,
  children,
  testId,
}: Props) => {
  const { formatAmount, currency } = useCurrency();
  const words =
    !display && amount
      ? amountInWords(parseFloat(amount.toFixed(2)), currency)
      : undefined;

  return (
    <div className={styles.anchor} ref={ref} aria-live="polite">
      <HeroPanel
        caption={caption || words}
        testId={testId}
        items={stats?.length ? stats : undefined}
        label={prefix?.trim() || "Result"}
        value={
          <>
            <span>{display ?? formatAmount(amount)}</span>
            {previousAmount !== undefined && (
              <del className={styles.previous} data-testid="previous-amount">
                <span className={styles.hidden}>{previousLabel} </span>
                {formatAmount(previousAmount)}
              </del>
            )}
          </>
        }
      >
        {children}
      </HeroPanel>
    </div>
  );
};

export default AmountBanner;
