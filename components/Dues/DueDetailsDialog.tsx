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
import { parseTagKey, tagKey } from "@/constants/tags";
import { PATHS } from "@/constants/path";
import { formatDateOnly, isDateOnly } from "@/helpers/dates";
import { validateMoneyInput } from "@/helpers/money";
import { canReopen } from "@/services/finance/dues";
import type { DueSource } from "@/types/contracts/enums.generated";
import type { DueEntry, DueSettingsPatch } from "@/types/DueTypes";
import AlertsField from "./AlertsField";
import { alertsText, automaticAlertsText, draftOf, readAlerts } from "./dueAlerts";
import DueSettingsFields from "./DueSettingsFields";
import type { DueSettingsDraft } from "./DueSettingsFields";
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
  | { type: "settings"; patch: DueSettingsPatch }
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
  loan_payment: { href: PATHS.LOANS, label: "Open loans" },
  investment: { href: PATHS.INVESTMENTS, label: "Open investments" },
};

const sourcePage = (entry: DueEntry) => {
  if (entry.source === "recurring" || entry.source === "recurring_statement") {
    return { href: PATHS.RECURRING_ITEMS, label: "Open recurring items" };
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

  /** Set while the colour, tag and alerts are being changed. */
  const [draft, setDraft] = useState<DueSettingsDraft | null>(null);
  const [alertErrors, setAlertErrors] = useState<Record<number, string>>({});

  // A recurring item's alerts are the item's own, including a reminder made before it had them.
  const shownAlerts = entry.alerts ?? entry.defaultAlerts ?? null;
  const isRecurring = entry.source === "recurring" || entry.source === "recurring_statement";
  // The tag of a recurring item is set on the item, not here.
  const ownTag = entry.tagId && !isRecurring ? tagKey(entry.tagId, entry.subtagId) : "";

  const saveSettings = () => {
    if (draft === null) return;
    const chosen = readAlerts(draft.drafts);
    setAlertErrors(chosen.errors);
    if (Object.keys(chosen.errors).length > 0) return;

    // Only what changed: alerts sent again would count as chosen just now.
    const isSame = JSON.stringify(chosen.alerts) === JSON.stringify(shownAlerts ?? []);
    const patch: DueSettingsPatch = {
      ...(isSame ? {} : { alerts: chosen.alerts }),
      ...(draft.color === entry.color ? {} : { color: draft.color }),
      ...(draft.tag === ownTag ? {} : parseTagKey(draft.tag)),
    };
    if (Object.keys(patch).length === 0) setDraft(null);
    else onAction({ type: "settings", patch });
  };

  const isCard = entry.source === "card_due" || entry.source === "card_statement";
  const isReminder = entry.source === "reminder";
  const isSettled = entry.status === "done" || entry.status === "skipped";
  const isOpen = canComplete(entry);
  const isPayable = canCompleteNow(entry, today);
  // A recurring item is paid in its own dialog, which records the expense it makes.
  const takesPayment = isOpen && entry.kind === "bill" && (entry.source === "investment" || isReminder);
  const canSkip = isOpen && !(isCard && entry.recordId !== null);
  /** Paying, ticking off or taking that back, which goes in the footer. */
  const hasMainAction = isPayable || canReopen(entry);
  const page = sourcePage(entry);

  const complete = () => {
    if (!takesPayment) {
      onAction({ type: "complete" });
      return;
    }

    const money = amount.trim() ? validateMoneyInput(amount) : {};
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
    // The bill date of a recurring item is named by the due date it belongs to.
    ...(entry.source === "recurring_statement"
      ? [{ label: "Payment due", value: formatDateOnly(entry.occurrence) }]
      : []),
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

          {takesPayment && draft === null && (
            <div className={styles.pair}>
              <TextField
                fullWidth
                type="number"
                label="Amount paid (optional)"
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

          {draft === null ? (
            <div className={styles.alertsNow} data-testid="alerts-now">
              <div>
                <span className={styles.colorsLabel}>Telegram alerts</span>
                <p>
                  {shownAlerts
                    ? alertsText(shownAlerts)
                    : isRecurring
                      ? "None set on the recurring item."
                      : `Automatic: ${automaticAlertsText(entry.source, entry.kind !== "bill")}`}
                </p>
                {isRecurring && shownAlerts && <p className={styles.hint}>Set on the recurring item.</p>}
              </div>
              <ActionButton
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() =>
                  setDraft({
                    tag: ownTag,
                    color: entry.color,
                    drafts: (shownAlerts ?? []).map(draftOf),
                  })
                }
              >
                {isReminder ? "Set alerts" : "Customise"}
              </ActionButton>
            </div>
          ) : (
            <div className={styles.stack}>
              {isReminder ? (
                <AlertsField
                  value={draft.drafts}
                  onChange={(drafts) => setDraft({ ...draft, drafts })}
                  errors={alertErrors}
                  hasTime={entry.time !== null}
                  disabled={busy}
                />
              ) : (
                <DueSettingsFields
                  source={entry.source}
                  value={draft}
                  onChange={setDraft}
                  errors={alertErrors}
                  isEvent={entry.kind !== "bill"}
                  disabled={busy}
                />
              )}
            </div>
          )}

          {draft === null && <div className={styles.more}>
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
            {canSkip && !hasMainAction && (
              <ActionButton
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => onAction({ type: "skip" })}
              >
                Skip this one
              </ActionButton>
            )}
            {isReminder && hasMainAction && (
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
          </div>}
        </div>
      </DialogContent>

      {draft !== null && (
        <DialogActions>
          <ActionButton
            variant="outline"
            disabled={busy}
            onClick={() => {
              setDraft(null);
              setAlertErrors({});
            }}
          >
            Cancel
          </ActionButton>
          <ActionButton
            variant="solid"
            loading={busy}
            disabled={busy}
            onClick={saveSettings}
            data-testid="alerts-save"
          >
            Save changes
          </ActionButton>
        </DialogActions>
      )}

      {draft === null && !hasMainAction && isReminder && (
        <DialogActions>
          <ActionButton
            variant="outline"
            tone="danger"
            disabled={busy}
            onClick={() => onAction({ type: "delete" })}
          >
            Delete
          </ActionButton>
          <ActionButton variant="solid" disabled={busy} onClick={() => onAction({ type: "edit" })}>
            Edit
          </ActionButton>
        </DialogActions>
      )}

      {draft === null && hasMainAction && (
        <DialogActions>
          {canSkip && isPayable && (
            <ActionButton
              variant="outline"
              disabled={busy}
              onClick={() => onAction({ type: "skip" })}
            >
              Skip this one
            </ActionButton>
          )}
          {isSettled ? (
            <ActionButton
              variant="outline"
              loading={busy}
              disabled={busy}
              onClick={() => onAction({ type: "reopen" })}
            >
              {entry.status === "skipped" ? "Undo skip" : "Mark as not done"}
            </ActionButton>
          ) : entry.source === "card_statement" ? (
            <ActionButton
              variant="solid"
              loading={busy}
              disabled={busy}
              onClick={() => onAction({ type: "bill", paid: false })}
              data-testid="due-complete"
            >
              Add bill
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
