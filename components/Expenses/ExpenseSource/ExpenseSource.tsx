"use client";

import type React from "react";
import BankLogo from "@/components/Cards/BankLogo";
import { Tooltip } from "uireload";
import CashOutlinedIcon from "uireload/icons/CashOutlined";
import styles from "./ExpenseSource.module.css";

/**
 * Where an expense's money came from: a bank account, a credit or debit card, or cash.
 *
 * `none` for an expense that names no account, which draws nothing rather than a placeholder.
 */
export type ExpenseSource =
  | { kind: "bank"; bankName: string; tooltip: string }
  | { kind: "card"; bankName: string; tooltip: string }
  | { kind: "cash"; tooltip: string }
  | { kind: "none" };

type Props = {
  source: ExpenseSource;
};

/** Both avatars share one size, so the title column lines up whatever the source. */
const SIZE = 28;

/**
 * The avatar for an expense's source: the bank's logo for an account, the issuing bank's logo for
 * a card, and a cash icon for cash. The details are in a tooltip on hover.
 */
const ExpenseSourceAvatar = ({ source }: Props) => {
  if (source.kind === "none") {
    return null;
  }

  if (source.kind === "cash") {
    return (
      <Tooltip label={source.tooltip}>
        <span className={styles.cash} aria-label={source.tooltip}>
          <CashOutlinedIcon size="1rem" aria-hidden="true" />
        </span>
      </Tooltip>
    );
  }

  return (
    <Tooltip label={source.tooltip}>
      <span className={styles.logo} aria-label={source.tooltip}>
        <BankLogo bankName={source.bankName} size={SIZE} />
      </span>
    </Tooltip>
  );
};

export default ExpenseSourceAvatar;

/** A title cell with the source avatar in front of it. */
export const SourcedTitle = ({ source, children }: { source: ExpenseSource; children: React.ReactNode }) => (
  <div className={styles.titleCell}>
    <ExpenseSourceAvatar source={source} />
    <div className={styles.titleText}>{children}</div>
  </div>
);
