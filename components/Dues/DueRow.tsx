"use client";

import CheckCircleFilledIcon from "uireload/icons/CheckCircleFilled";
import CheckCircleIcon from "uireload/icons/CheckCircleOutlined";
import ReceiptLongOutlinedIcon from "uireload/icons/ReceiptLongOutlined";
import { IconButton } from "@/components/Elements";
import ListRow, { RowIcon } from "@/components/Common/ListRow/ListRow";
import BankLogo from "@/components/Cards/BankLogo";
import { getSubscriptionPreset } from "@/constants/subscriptions";
import type { DueEntry } from "@/types/DueTypes";
import { amountText, canCompleteNow, doneLabel, dueLook, dueText, formatTime } from "./dueHelpers";

import styles from "./DueRow.module.css";

type Props = {
  entry: DueEntry;
  today: string;
  busy?: boolean;
  onOpen: (entry: DueEntry) => void;
  /** Left out where the list is only read: the row then has no tick. */
  onComplete?: (entry: DueEntry) => void;
};

/** The picture of an entry: the bank of a card, the logo of a subscription, or its icon. */
export const DuePicture = ({ entry }: { entry: DueEntry }) => {
  const { icon: Icon } = dueLook(entry);
  const isCard = entry.source === "card_due" || entry.source === "card_statement";
  if (isCard) return <BankLogo bankName={entry.subtitle?.split(" •")[0] ?? ""} size={26} />;

  const logo =
    entry.source === "recurring" || entry.source === "recurring_statement"
      ? getSubscriptionPreset(entry.title)?.iconUrl
      : undefined;

  return logo ? (
    <img src={logo} alt="" width={24} height={24} />
  ) : (
    <Icon size="1.4rem" aria-hidden="true" />
  );
};

export const DueIcon = ({ entry }: { entry: DueEntry }) => (
  <RowIcon color={dueLook(entry).color}>
    <DuePicture entry={entry} />
  </RowIcon>
);

/** One entry of a list. Pressing it opens its details; the tick settles it. */
const DueRow = ({ entry, today, busy, onOpen, onComplete }: Props) => {
  const { color, label } = dueLook(entry);
  const what =
    entry.source === "card_due"
      ? "Payment due"
      : entry.source === "card_statement"
        ? "Bill date"
        : label;

  const isFaded = entry.status === "skipped" || entry.status === "past";

  return (
    <ListRow
      icon={<DuePicture entry={entry} />}
      color={color}
      title={entry.title}
      amount={amountText(entry)}
      status={dueText(entry, today)}
      what={entry.time ? `${what} · ${formatTime(entry.time)}` : what}
      date={entry.date}
      tone={entry.status === "overdue" ? "late" : isFaded ? "faded" : undefined}
      onOpen={() => onOpen(entry)}
      testId="due-row"
      trailing={
        onComplete === undefined ? undefined : canCompleteNow(entry, today) ? (
          entry.source === "card_statement" ? (
            <IconButton
              aria-label={`Add bill: ${entry.title}`}
              className={styles.tick}
              disabled={busy}
              onClick={() => onComplete(entry)}
            >
              <ReceiptLongOutlinedIcon size="1.6rem" />
            </IconButton>
          ) : (
            <IconButton
              aria-label={`${doneLabel(entry)}: ${entry.title}`}
              className={styles.tick}
              disabled={busy}
              onClick={() => onComplete(entry)}
            >
              <CheckCircleIcon size="1.6rem" />
            </IconButton>
          )
        ) : (
          <span className={styles.ticked} aria-hidden="true">
            {entry.status === "done" && <CheckCircleFilledIcon size="1.6rem" />}
          </span>
        )
      }
    />
  );
};

export default DueRow;
