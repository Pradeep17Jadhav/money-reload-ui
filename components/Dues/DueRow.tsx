"use client";

import type { CSSProperties } from "react";
import CheckCircleFilledIcon from "uireload/icons/CheckCircleFilled";
import CheckCircleIcon from "uireload/icons/CheckCircleOutlined";
import { IconButton } from "@/components/Elements";
import BankLogo from "@/components/Cards/BankLogo";
import { getSubscriptionPreset } from "@/constants/subscriptions";
import type { DueEntry } from "@/types/DueTypes";
import { amountText, canCompleteNow, doneLabel, dueLook, dueText, formatTime } from "./dueHelpers";

import styles from "./DueRow.module.css";

type Props = {
  entry: DueEntry;
  today: string;
  busy: boolean;
  onOpen: (entry: DueEntry) => void;
  onComplete: (entry: DueEntry) => void;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** The picture of an entry: the bank of a card, the logo of a subscription, or its icon. */
export const DueIcon = ({ entry }: { entry: DueEntry }) => {
  const { icon: Icon, color } = dueLook(entry);
  const isCard = entry.source === "card_due" || entry.source === "card_statement";
  const logo =
    entry.source === "recurring" ? getSubscriptionPreset(entry.title)?.iconUrl : undefined;
  const bank = entry.subtitle?.split(" •")[0] ?? "";

  return (
    <span className={styles.icon} style={{ "--due-color": color } as CSSProperties}>
      {isCard ? (
        <BankLogo bankName={bank} size={26} />
      ) : logo ? (
        <img src={logo} alt="" width={24} height={24} />
      ) : (
        <Icon size="1.4rem" aria-hidden="true" />
      )}
    </span>
  );
};

/** One entry of a list. Pressing it opens its details; the tick settles it. */
const DueRow = ({ entry, today, busy, onOpen, onComplete }: Props) => {
  const { color, label } = dueLook(entry);
  const amount = amountText(entry);
  const what =
    entry.source === "card_due"
      ? "Payment due"
      : entry.source === "card_statement"
        ? "Bill date"
        : label;

  return (
    <li
      className={styles.row}
      data-status={entry.status}
      data-testid="due-row"
      style={{ "--due-color": color } as CSSProperties}
    >
      <button type="button" className={styles.open} onClick={() => onOpen(entry)}>
        <DueIcon entry={entry} />
        <span className={styles.copy}>
          <span className={styles.title}>{entry.title}</span>
          <span className={styles.meta}>
            {amount && <b>{amount}</b>}
            <span className={styles.status}>{dueText(entry, today)}</span>
          </span>
          <span className={styles.what}>
            {what}
            {entry.time && ` · ${formatTime(entry.time)}`}
          </span>
        </span>
        <span className={styles.date} aria-label={entry.date}>
          <b>{entry.date.slice(8)}</b>
          <span>{MONTHS[Number(entry.date.slice(5, 7)) - 1]}</span>
        </span>
      </button>
      {canCompleteNow(entry, today) ? (
        <IconButton
          aria-label={`${doneLabel(entry)}: ${entry.title}`}
          className={styles.tick}
          disabled={busy}
          onClick={() => onComplete(entry)}
        >
          <CheckCircleIcon size="1.6rem" />
        </IconButton>
      ) : (
        <span className={styles.ticked} aria-hidden="true">
          {entry.status === "done" && <CheckCircleFilledIcon size="1.6rem" />}
        </span>
      )}
    </li>
  );
};

export default DueRow;
