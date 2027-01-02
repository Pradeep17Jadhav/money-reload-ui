"use client";

import classnames from "classnames";
import type { CSSProperties, ReactNode } from "react";

import styles from "./ListRow.module.css";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** The square picture of a row, tinted in its colour. */
export const RowIcon = ({ color, children }: { color: string; children: ReactNode }) => (
  <span className={styles.icon} style={{ "--row-color": color } as CSSProperties}>
    {children}
  </span>
);

type Props = {
  icon: ReactNode;
  color: string;
  title: ReactNode;
  /** The main figure. */
  amount?: ReactNode;
  /** What stands beside the figure. */
  status?: ReactNode;
  /** What it is, beside a dot in its colour. */
  what: ReactNode;
  /** `YYYY-MM-DD`, or nothing for a row without a date. */
  date?: string | null;
  /** Shows the month and year of the date, for one that is years away. */
  isFarDate?: boolean;
  tone?: "late" | "faded";
  /** Tints the row, for something still to be paid. */
  isHighlighted?: boolean;
  onOpen: () => void;
  openLabel?: string;
  /** What the row ends with, outside of what opens it. */
  trailing?: ReactNode;
  testId?: string;
};

/** One entry of a list: picture, name, figure and the day as a calendar leaf. Pressing it opens it. */
const ListRow = ({
  icon,
  color,
  title,
  amount,
  status,
  what,
  date,
  isFarDate = false,
  tone,
  isHighlighted,
  onOpen,
  openLabel,
  trailing,
  testId,
}: Props) => {
  const month = date ? MONTHS[Number(date.slice(5, 7)) - 1] : "";

  return (
    <li
      className={styles.row}
      data-tone={tone}
      data-highlight={isHighlighted || undefined}
      data-testid={testId}
      style={{ "--row-color": color } as CSSProperties}
    >
      <button type="button" className={styles.open} onClick={onOpen} aria-label={openLabel}>
        <RowIcon color={color}>{icon}</RowIcon>
        <span className={styles.copy}>
          <span className={styles.title}>{title}</span>
          <span className={styles.meta}>
            {amount && <b>{amount}</b>}
            {status && <span className={styles.status}>{status}</span>}
          </span>
          <span className={styles.what}>{what}</span>
        </span>
        {date && (
          <span className={styles.date} aria-label={date}>
            <b>{isFarDate ? month : date.slice(8)}</b>
            <span>{isFarDate ? date.slice(0, 4) : month}</span>
          </span>
        )}
      </button>
      {trailing}
    </li>
  );
};

type ListRowsProps = {
  children: ReactNode;
  label: string;
  /** Gives the list a surface, where it does not lie on one already. */
  hasSurface?: boolean;
};

export const ListRows = ({ children, label, hasSurface = false }: ListRowsProps) => (
  <ul className={classnames(styles.list, hasSurface && styles.surface)} aria-label={label}>
    {children}
  </ul>
);

export default ListRow;
