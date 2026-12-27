"use client";

import { useState } from "react";
import CurrencyRupeeIcon from "uireload/icons/CurrencyRupee";
import DeleteOutlinedIcon from "uireload/icons/DeleteOutlined";
import EditOutlinedIcon from "uireload/icons/EditOutlined";
import PauseOutlinedIcon from "uireload/icons/PauseOutlined";
import PlayOutlinedIcon from "uireload/icons/PlayOutlined";
import StopOutlinedIcon from "uireload/icons/StopOutlined";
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
import { DueIcon } from "@/components/Dues/DueRow";
import { amountText, canComplete, dueLook, dueText } from "@/components/Dues/dueHelpers";
import { categoryLook } from "@/components/Recurring/recurringHelpers";
import type { RecurringTab } from "@/components/Recurring/recurringHelpers";
import { REPEAT_OPTIONS } from "@/constants/dues";
import { formatDateOnly, isDateOnly } from "@/helpers/dates";
import { validateMoneyInput } from "@/helpers/money";
import { ordinal } from "@/sdk/finance/recurring";
import { canReopen } from "@/services/finance/dues";
import type { DueEntry } from "@/types/DueTypes";
import type { RecurringItem } from "@/types/FinanceTypes";

import styles from "@/components/Dues/DueDialogs.module.css";

export type RecurringAction =
  | { type: "complete"; amount?: number; paidOn: string }
  | { type: "skip" }
  | { type: "reopen" }
  | { type: "status"; status: RecurringTab }
  | { type: "edit" }
  | { type: "delete" };

type Props = {
  item: RecurringItem;
  /** Its overdue or next date on Dues. */
  entry: DueEntry;
  today: string;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onAction: (action: RecurringAction) => void;
};

/** Everything about one recurring item, and what can be done with it. Drawn like a Dues entry. */
const RecurringDetailDialog = ({ item, entry, today, busy, error, onClose, onAction }: Props) => {
  const [amount, setAmount] = useState(entry.amount === null ? "" : String(entry.amount / 100));
  const [paidOn, setPaidOn] = useState(today);
  const [errors, setErrors] = useState<{ amount?: string; paidOn?: string }>({});

  const isActive = item.status === "active";
  const isOpen = isActive && canComplete(entry);
  const canTakeBack = isActive && canReopen(entry);

  const complete = () => {
    const money = validateMoneyInput(amount);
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
    ...(isActive
      ? [
          { label: "Due", value: formatDateOnly(entry.date) },
          { label: "Status", value: dueText(entry, today) },
        ]
      : [{ label: "Status", value: item.status === "paused" ? "Paused" : "Stopped" }]),
    { label: "Amount", value: amountText(entry) ?? "Changes each time" },
    {
      label: "Repeats",
      value: REPEAT_OPTIONS.find((option) => option.value === item.frequency)?.label,
    },
    ...(item.billDay
      ? [
          {
            label: "Bill date",
            value:
              isActive && item.nextBillDate
                ? formatDateOnly(item.nextBillDate)
                : `${ordinal(item.billDay)} of the month`,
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
      title={item.title}
      showCloseButton
      testId="recurring-item-details"
    >
      <DialogContent>
        <DialogBanner message={error} />
        <div className={styles.stack}>
          <div className={styles.head}>
            <DueIcon entry={entry} />
            <span>{categoryLook(item.tagId, item.subtagId)?.label ?? dueLook(entry).label}</span>
          </div>
          <FactGrid facts={facts} />
          {item.notes && <p className={styles.notes}>{item.notes}</p>}
          {!isActive && (
            <p className={styles.hint}>
              {item.status === "paused"
                ? "While it is paused, it is not on Dues and sends no alerts. Nothing from the pause is overdue once you resume it."
                : "It is no longer on Dues. What you paid stays there, and you can start it again."}
            </p>
          )}

          {isOpen && (
            <div className={styles.pair}>
              <TextField
                fullWidth
                type="number"
                label="Amount paid"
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
            <ActionButton
              variant="outline"
              size="sm"
              startIcon={<EditOutlinedIcon />}
              disabled={busy}
              onClick={() => onAction({ type: "edit" })}
            >
              Edit
            </ActionButton>
            {isActive && (
              <ActionButton
                variant="outline"
                size="sm"
                startIcon={<PauseOutlinedIcon />}
                disabled={busy}
                onClick={() => onAction({ type: "status", status: "paused" })}
              >
                Pause
              </ActionButton>
            )}
            {item.status !== "stopped" && (
              <ActionButton
                variant="outline"
                size="sm"
                startIcon={<StopOutlinedIcon />}
                disabled={busy}
                onClick={() => onAction({ type: "status", status: "stopped" })}
              >
                Stop
              </ActionButton>
            )}
            <ActionButton
              variant="outline"
              tone="danger"
              size="sm"
              startIcon={<DeleteOutlinedIcon />}
              disabled={busy}
              onClick={() => onAction({ type: "delete" })}
            >
              Delete
            </ActionButton>
          </div>
        </div>
      </DialogContent>

      {(isOpen || canTakeBack || !isActive) && (
        <DialogActions>
          {!isActive && (
            <ActionButton
              variant="solid"
              startIcon={<PlayOutlinedIcon />}
              loading={busy}
              disabled={busy}
              onClick={() => onAction({ type: "status", status: "active" })}
            >
              {item.status === "paused" ? "Resume" : "Start again"}
            </ActionButton>
          )}
          {canTakeBack && (
            <ActionButton
              variant="outline"
              loading={busy}
              disabled={busy}
              onClick={() => onAction({ type: "reopen" })}
            >
              {entry.status === "skipped" ? "Undo skip" : "Mark as not done"}
            </ActionButton>
          )}
          {isOpen && (
            <>
              <ActionButton
                variant="outline"
                disabled={busy}
                onClick={() => onAction({ type: "skip" })}
              >
                Skip this one
              </ActionButton>
              <ActionButton
                variant="solid"
                loading={busy}
                disabled={busy}
                onClick={complete}
                data-testid="recurring-complete"
              >
                Mark paid
              </ActionButton>
            </>
          )}
        </DialogActions>
      )}
    </AppDialog>
  );
};

export default RecurringDetailDialog;
