"use client";

import Link from "next/link";
import { useState } from "react";
import CurrencyRupeeIcon from "uireload/icons/CurrencyRupee";
import {
  ActionButton,
  DateField,
  DialogActions,
  DialogContent,
  TextField,
} from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import FactGrid from "@/components/Common/FactGrid/FactGrid";
import type { Fact } from "@/components/Common/FactGrid/FactGrid";
import { REPEAT_OPTIONS } from "@/constants/dues";
import { PATHS } from "@/constants/path";
import { formatDateOnly, isDateOnly } from "@/helpers/dates";
import { validateMoneyInput } from "@/helpers/money";
import { canReopen } from "@/services/finance/dues";
import type { DueSource } from "@/types/contracts/enums.generated";
import type { DueEntry } from "@/types/DueTypes";
import {
  amountText,
  canComplete,
  canCompleteNow,
  doneLabel,
  dueLook,
  dueText,
  formatTime,
} from "./dueHelpers";
import { DueIcon } from "./DueRow";

import styles from "./DueDialogs.module.css";

export type DueAction =
  | { type: "complete"; amount?: number; paidOn?: string }
  | { type: "skip" }
  | { type: "reopen" }
  | { type: "bill"; paid: boolean }
  | { type: "edit" }
  | { type: "delete" };

type Props = {
  entry: DueEntry;
  today: string;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onAction: (action: DueAction) => void;
};

/** The page that keeps the record behind an entry. */
const SOURCE_PAGES: Partial<Record<DueSource, { href: string; label: string }>> = {
  card_statement: { href: PATHS.CREDIT_CARDS, label: "Open credit cards" },
  card_due: { href: PATHS.CREDIT_CARDS, label: "Open credit cards" },
  loan_emi: { href: PATHS.LOANS, label: "Open loans" },
  expense: { href: PATHS.EXPENSES, label: "Open expenses" },
  investment: { href: PATHS.INVESTMENTS, label: "Open investments" },
};

const sourcePage = (entry: DueEntry) => {
  if (entry.source === "recurring") {
    return { href: `/recurring/${entry.sourceId}`, label: "Open recurring item" };
  }

  return entry.source === "fund_sip"
    ? { href: `${PATHS.MUTUAL_FUNDS}/${entry.sourceId}`, label: "Open fund" }
    : SOURCE_PAGES[entry.source];
};

/** Everything about one entry, and what can be done with it. */
const DueDetailsDialog = ({ entry, today, busy, error, onClose, onAction }: Props) => {
  const [amount, setAmount] = useState(
    entry.amount === null ? "" : String(entry.amount / 100),
  );
  const [paidOn, setPaidOn] = useState(today);
  const [errors, setErrors] = useState<{ amount?: string; paidOn?: string }>({});

  const isCard = entry.source === "card_due" || entry.source === "card_statement";
  const isReminder = entry.source === "reminder";
  const isSettled = entry.status === "done" || entry.status === "skipped";
  const isOpen = canComplete(entry);
  const isPayable = canCompleteNow(entry, today);
  const takesPayment =
    isOpen &&
    entry.kind === "bill" &&
    (entry.source === "recurring" || entry.source === "investment" || isReminder);
  const page = sourcePage(entry);

  const complete = () => {
    if (!takesPayment) {
      onAction({ type: "complete" });
      return;
    }

    // Only a recurring item keeps a payment, which has to have an amount.
    const isRequired = entry.source === "recurring";
    const money = amount.trim() || isRequired ? validateMoneyInput(amount) : {};
    const next = {
      ...(money.error ? { amount: money.error } : {}),
      ...(isDateOnly(paidOn) ? {} : { paidOn: "Choose the date it was paid." }),
    };
    setErrors(next);
    if (Object.keys(next).length === 0) {
      onAction({ type: "complete", amount: money.paise, paidOn });
    }
  };

  const facts: Fact[] = [
    {
      label: entry.kind === "bill" ? "Due" : "When",
      value: `${formatDateOnly(entry.date)}${entry.time ? `, ${formatTime(entry.time)}` : ""}`,
    },
    { label: "Status", value: dueText(entry, today) },
    ...(entry.kind === "bill" || entry.amount !== null
      ? [{ label: entry.status === "done" ? "Paid" : "Amount", value: amountText(entry) ?? "Not entered" }]
      : []),
    { label: "Type", value: dueLook(entry).label },
    ...(entry.frequency
      ? [
          {
            label: "Repeats",
            value: REPEAT_OPTIONS.find((option) => option.value === entry.frequency)?.label,
          },
        ]
      : []),
  ];

  return (
    <AppDialog
      open
      onClose={busy ? undefined : onClose}
      busy={busy}
      size="xs"
      title={entry.title}
      showCloseButton
      testId="due-details"
    >
      <DialogContent>
        <DialogBanner message={error} />
        <div className={styles.stack}>
          <div className={styles.head}>
            <DueIcon entry={entry} />
            <span>{entry.subtitle ?? dueLook(entry).label}</span>
          </div>
          <FactGrid facts={facts} />
          {entry.notes && <p className={styles.notes}>{entry.notes}</p>}

          {entry.source === "card_statement" && !isSettled && (
            <p className={styles.hint}>
              Enter the bill once it arrives, and its due date gets the amount.
            </p>
          )}
          {entry.source === "card_due" && entry.recordId === null && !isSettled && (
            <p className={styles.hint}>
              Enter the bill amount to add the payment to your expenses, or mark it paid without
              one.
            </p>
          )}

          {entry.source === "fund_sip" && isOpen && (
            <p className={styles.hint}>
              {isPayable
                ? "Marking it paid adds the units to your fund, at the NAV of this day."
                : "You can mark it paid from this day on. The units are then added to your fund."}
            </p>
          )}

          {takesPayment && (
            <div className={styles.pair}>
              <TextField
                fullWidth
                type="number"
                label={entry.source === "recurring" ? "Amount paid" : "Amount paid (optional)"}
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                error={!!errors.amount}
                helperText={errors.amount}
                disabled={busy}
                startAdornment={<CurrencyRupeeIcon size="1.25rem" />}
                step="0.01"
                min={0}
              />
              <DateField
                fullWidth
                label="Paid on"
                value={paidOn}
                onValueChange={setPaidOn}
                error={!!errors.paidOn}
                helperText={errors.paidOn}
                disabled={busy}
              />
            </div>
          )}

          <div className={styles.more}>
            {isCard && entry.recordId === null && !isSettled && entry.source === "card_statement" && (
              <ActionButton
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => onAction({ type: "bill", paid: false })}
              >
                Enter bill amount
              </ActionButton>
            )}
            {entry.source === "card_due" && entry.recordId === null && !isSettled && (
              <ActionButton
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => onAction({ type: "complete" })}
              >
                Mark paid without amount
              </ActionButton>
            )}
            {isCard && entry.recordId !== null && (
              <ActionButton
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => onAction({ type: "bill", paid: false })}
              >
                Edit bill
              </ActionButton>
            )}
            {isOpen && !(isCard && entry.recordId !== null) && (
              <ActionButton
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => onAction({ type: "skip" })}
              >
                Skip this one
              </ActionButton>
            )}
            {isReminder && (
              <>
                <ActionButton
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => onAction({ type: "edit" })}
                >
                  Edit
                </ActionButton>
                <ActionButton
                  variant="outline"
                  tone="danger"
                  size="sm"
                  disabled={busy}
                  onClick={() => onAction({ type: "delete" })}
                >
                  Delete
                </ActionButton>
              </>
            )}
            {page && (
              <ActionButton as={Link} href={page.href} size="sm">
                {page.label}
              </ActionButton>
            )}
          </div>
        </div>
      </DialogContent>

      {(isPayable || canReopen(entry)) && (
        <DialogActions>
          {isSettled ? (
            <ActionButton
              variant="outline"
              loading={busy}
              disabled={busy}
              onClick={() => onAction({ type: "reopen" })}
            >
              {entry.status === "skipped" ? "Undo skip" : "Mark as not done"}
            </ActionButton>
          ) : (
            <ActionButton
              variant="solid"
              loading={busy}
              disabled={busy}
              onClick={() =>
                entry.source === "card_due" ? onAction({ type: "bill", paid: true }) : complete()
              }
              data-testid="due-complete"
            >
              {entry.source === "card_due" && entry.recordId === null
                ? "Enter amount and pay"
                : doneLabel(entry)}
            </ActionButton>
          )}
        </DialogActions>
      )}
    </AppDialog>
  );
};

export default DueDetailsDialog;
