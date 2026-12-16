import classnames from "classnames";
import { formatPaise, formatPercent } from "@/helpers/money";

import styles from "./Stocks.module.css";

/** `profit`, `loss` or `flat` for a signed figure; `flat` when there is no figure. */
export const toneOf = (value: number | null | undefined) =>
  value === null || value === undefined || value === 0
    ? "flat"
    : value > 0
      ? "profit"
      : "loss";

const sign = (value: number) => (value > 0 ? "+" : "");

/** Signed money in paise, coloured by direction. `-` when unknown. */
export const SignedMoney = ({
  paise,
  className,
}: {
  paise: number | null | undefined;
  className?: string;
}) => (
  <span className={classnames(styles.figure, styles[toneOf(paise)], className)}>
    {paise === null || paise === undefined
      ? "-"
      : `${sign(paise)}${formatPaise(paise)}`}
  </span>
);

/** A signed percentage, coloured by direction. `-` when unknown. */
export const SignedPercent = ({
  value,
  className,
}: {
  value: number | null | undefined;
  className?: string;
}) => (
  <span className={classnames(styles.figure, styles[toneOf(value)], className)}>
    {value === null || value === undefined
      ? "-"
      : `${sign(value)}${formatPercent(value)}`}
  </span>
);

/** Plain money in paise with tabular figures. */
export const Money = ({ paise }: { paise: number | null | undefined }) => (
  <span className={styles.figure}>{formatPaise(paise)}</span>
);

/** A whole number of shares. */
export const formatShares = (quantity: number) =>
  quantity.toLocaleString("en-IN");

/** "3 years 2 months", "40 days" for a holding period. */
export const formatHoldingPeriod = (days: number) => {
  if (days < 60) return `${days} day${days === 1 ? "" : "s"}`;
  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30.4375);
  if (years === 0) return `${months} months`;
  return months === 0
    ? `${years} yr${years === 1 ? "" : "s"}`
    : `${years} yr${years === 1 ? "" : "s"} ${months} mo`;
};
