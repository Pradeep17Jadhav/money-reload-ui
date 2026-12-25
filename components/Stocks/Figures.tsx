"use client";

import classnames from "classnames";
import { TrendValue } from "uireload";
import { formatPaise, formatPercent } from "@/helpers/money";

import styles from "./Stocks.module.css";

/** `profit`, `loss` or `flat` for a signed figure; `flat` when there is no figure. */
export const toneOf = (value: number | null | undefined) =>
  value === null || value === undefined || value === 0
    ? "flat"
    : value > 0
      ? "profit"
      : "loss";

type SignedProps = {
  value: number | null | undefined;
  format: (value: number) => string;
  className?: string;
};

/** A change, green or red by direction, which a screen reader hears as "up" or "down". */
const Signed = ({ value, format, className }: SignedProps) => (
  <TrendValue
    className={classnames(styles.figure, className)}
    formatValue={format}
    sign="symbol"
    size="inherit"
    value={value ?? null}
  />
);

/** Signed money in paise, coloured by direction. A dash when unknown. */
export const SignedMoney = ({
  paise,
  className,
}: {
  paise: number | null | undefined;
  className?: string;
}) => <Signed className={className} format={formatPaise} value={paise} />;

/** A signed percentage, coloured by direction. A dash when unknown. */
export const SignedPercent = ({
  value,
  className,
}: {
  value: number | null | undefined;
  className?: string;
}) => <Signed className={className} format={formatPercent} value={value} />;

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
