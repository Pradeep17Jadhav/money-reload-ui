"use client";

import React from "react";
import Link from "next/link";
import classnames from "classnames";
import RepeatRoundedIcon from "@mui/icons-material/RepeatRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import { formatPaise } from "@/helpers/money";
import { formatDateOnly } from "@/helpers/dates";
import { formatFrequency } from "@/sdk/finance/recurring";
import type { RecurringItem } from "@/types/FinanceTypes";

import styles from "./RecurringItemCard.module.css";

type Props = {
  item: RecurringItem;
};

const RecurringItemCard = ({ item }: Props) => {
  const overdue = item.dueState === "overdue";
  const dueText =
    item.dueState === "paid"
      ? "Paid"
      : item.daysUntilDue === null
        ? "No due date"
        : item.daysUntilDue < 0
          ? `Overdue by ${Math.abs(item.daysUntilDue)} days`
          : item.daysUntilDue === 0
            ? "Due today"
            : `Due in ${item.daysUntilDue} days`;

  return (
    <Link
      href={`/recurring/${item.id}`}
      className={classnames(styles.card, {
        [styles.overdue]: overdue,
        [styles.paid]: item.dueState === "paid",
      })}
      data-testid="recurring-item-card"
    >
      <div className={styles.iconWrap} aria-hidden>
        <RepeatRoundedIcon fontSize="small" />
      </div>
      <div className={styles.body}>
        <div className={styles.title}>{item.title}</div>
        <div className={styles.meta}>
          {formatFrequency(item.frequency)}
          {item.anchorDate ? ` · since ${formatDateOnly(item.anchorDate)}` : ""}
        </div>
      </div>
      <div>
        <div className={styles.amount}>
          {item.amountMode === "fixed" && item.fixedAmount !== null
            ? formatPaise(item.fixedAmount)
            : "Variable"}
        </div>
        <div className={styles.due}>{dueText}</div>
      </div>
      <ChevronRightRoundedIcon className={styles.chevron} aria-hidden />
    </Link>
  );
};

export default RecurringItemCard;
