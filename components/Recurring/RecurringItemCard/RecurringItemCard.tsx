"use client";

import classnames from "classnames";
import ChevronRightIcon from "uireload/icons/ChevronRight";
import RepeatIcon from "uireload/icons/Repeat";
import { formatPaise } from "@/helpers/money";
import { formatDateOnly } from "@/helpers/dates";
import { formatFrequency } from "@/sdk/finance/recurring";
import type { RecurringItem } from "@/types/FinanceTypes";

import styles from "./RecurringItemCard.module.css";

/** When the item is next due, in words: "Due in 3 days", "Overdue by 2 days", "Paid". */
export const dueTextOf = (item: RecurringItem): string =>
  item.dueState === "paid"
    ? "Paid"
    : item.daysUntilDue === null
      ? "No due date"
      : item.daysUntilDue < 0
        ? `Overdue by ${Math.abs(item.daysUntilDue)} days`
        : item.daysUntilDue === 0
          ? "Due today"
          : `Due in ${item.daysUntilDue} days`;

/** The amount of an item: its fixed figure, or "Variable". */
export const amountTextOf = (item: RecurringItem): string =>
  item.amountMode === "fixed" && item.fixedAmount !== null
    ? formatPaise(item.fixedAmount)
    : "Variable";

type Props = {
  item: RecurringItem;
  /** Opens the item's details, the same way a row of a dues list does. */
  onOpen: (item: RecurringItem) => void;
};

const RecurringItemCard = ({ item, onOpen }: Props) => {
  const overdue = item.dueState === "overdue";

  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className={classnames(styles.card, {
        [styles.overdue]: overdue,
        [styles.paid]: item.dueState === "paid",
      })}
      data-testid="recurring-item-card"
    >
      <div className={styles.iconWrap} aria-hidden>
        <RepeatIcon size="1.25rem" />
      </div>
      <div className={styles.body}>
        <div className={styles.title}>{item.title}</div>
        <div className={styles.meta}>
          {formatFrequency(item.frequency)}
          {item.anchorDate ? ` · since ${formatDateOnly(item.anchorDate)}` : ""}
        </div>
      </div>
      <div>
        <div className={styles.amount}>{amountTextOf(item)}</div>
        <div className={styles.due}>{dueTextOf(item)}</div>
      </div>
      <ChevronRightIcon size="1.5rem" className={styles.chevron} aria-hidden />
    </button>
  );
};

export default RecurringItemCard;
