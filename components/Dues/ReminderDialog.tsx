"use client";

import { useState } from "react";
import { ColorPicker } from "uireload";
import CurrencyRupeeIcon from "uireload/icons/CurrencyRupee";
import {
  ActionButton,
  DateField,
  DialogActions,
  DialogContent,
  DialogTitle,
  SelectField,
  TextField,
  TimeField,
} from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import {
  DUE_COLORS,
  REMINDER_CATEGORY_INFO,
  REMINDER_KIND_OPTIONS,
  REMIND_OPTIONS,
  REPEAT_OPTIONS,
  categoryOptionsFor,
} from "@/constants/dues";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { isDateOnly } from "@/helpers/dates";
import { validateMoneyInput } from "@/helpers/money";
import { createReminder, updateReminder } from "@/services/finance/dues";
import type {
  RecurrenceFrequency,
  ReminderCategory,
  ReminderColor,
  ReminderKind,
} from "@/types/contracts/enums.generated";
import type { Reminder } from "@/types/DueTypes";

import styles from "./DueDialogs.module.css";

type Props = {
  /** The reminder being edited, or `null` to add one. */
  reminder: Reminder | null;
  /** The day a new one starts on. */
  initialDate: string;
  onClose: () => void;
  onSaved: (reminder: Reminder) => void;
};

const TITLE_HINTS: Record<ReminderKind, string> = {
  bill: "Electricity bill",
  event: "Mum's birthday",
  task: "Wash the car",
};

/** What each kind usually is, until the user says otherwise. */
const DEFAULTS: Record<
  ReminderKind,
  { category: ReminderCategory; frequency: string; remind: string }
> = {
  bill: { category: "electricity", frequency: "monthly", remind: "3" },
  event: { category: "birthday", frequency: "yearly", remind: "1" },
  task: { category: "personal", frequency: "", remind: "0" },
};

const YEARLY: ReminderCategory[] = ["birthday", "anniversary"];

const SWATCHES = Object.values(DUE_COLORS);

const colorNamed = (value: string | null): ReminderColor | null =>
  (Object.keys(DUE_COLORS) as ReminderColor[]).find(
    (name) => DUE_COLORS[name].value === value?.toLowerCase(),
  ) ?? null;

/** Adds or edits a bill, an event or a task of the user's own. */
const ReminderDialog = ({ reminder, initialDate, onClose, onSaved }: Props) => {
  const { authorisedRequest } = useAuth();
  const [kind, setKind] = useState<ReminderKind>(reminder?.kind ?? "bill");
  const [title, setTitle] = useState(reminder?.title ?? "");
  const [category, setCategory] = useState<ReminderCategory>(
    reminder?.category ?? DEFAULTS.bill.category,
  );
  const [color, setColor] = useState<ReminderColor | null>(reminder?.color ?? null);
  const [date, setDate] = useState(reminder?.date ?? initialDate);
  const [time, setTime] = useState<string | null>(reminder?.time ?? null);
  const [isTimeInvalid, setIsTimeInvalid] = useState(false);
  const [frequency, setFrequency] = useState<string>(
    reminder ? (reminder.frequency ?? "") : DEFAULTS.bill.frequency,
  );
  const [until, setUntil] = useState(reminder?.until ?? "");
  const [amount, setAmount] = useState(reminder?.amount ? String(reminder.amount / 100) : "");
  const [remind, setRemind] = useState(
    reminder ? String(reminder.remindDaysBefore ?? "") : DEFAULTS.bill.remind,
  );
  const [notes, setNotes] = useState(reminder?.notes ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const changeKind = (next: ReminderKind) => {
    setKind(next);
    setErrors({});
    const info = REMINDER_CATEGORY_INFO[category];
    if (info.kind !== next) setCategory(DEFAULTS[next].category);
    // What was saved before is the user's choice; a new one starts from what is usual.
    if (!reminder) {
      setFrequency(DEFAULTS[next].frequency);
      setRemind(DEFAULTS[next].remind);
    }
  };

  const changeCategory = (next: ReminderCategory) => {
    setCategory(next);
    if (!reminder && kind === "event") setFrequency(YEARLY.includes(next) ? "yearly" : "");
  };

  const save = async () => {
    const next: Record<string, string> = {};
    const money = kind === "bill" && amount.trim() ? validateMoneyInput(amount) : {};

    if (!title.trim()) next.title = "Enter a title.";
    if (!isDateOnly(date)) next.date = "Choose a date.";
    if (isTimeInvalid) next.time = "Enter a time, such as 18:30.";
    if (money.error) next.amount = money.error;
    if (frequency && until) {
      if (!isDateOnly(until)) next.until = "Choose a date.";
      else if (until < date) next.until = "This cannot be before the first date.";
    }
    setErrors(next);
    setBanner(null);
    if (Object.keys(next).length > 0) return;

    const payload = {
      title: title.trim(),
      kind,
      category,
      color,
      date,
      time,
      frequency: (frequency || null) as RecurrenceFrequency | null,
      until: frequency && until ? until : null,
      amount: money.paise ?? null,
      remindDaysBefore: remind === "" ? null : Number(remind),
      notes: notes.trim() || null,
    };

    setIsSaving(true);
    try {
      onSaved(
        reminder
          ? await updateReminder(authorisedRequest, reminder.id, payload)
          : await createReminder(authorisedRequest, payload),
      );
    } catch (thrown) {
      const copy = getAuthErrorCopy(thrown);
      setBanner(copy.banner);
      setErrors(copy.fields);
      setIsSaving(false);
    }
  };

  return (
    <AppDialog
      open
      onClose={isSaving ? undefined : onClose}
      busy={isSaving}
      testId="reminder-dialog"
    >
      <DialogTitle>{reminder ? "Edit reminder" : "Add to calendar"}</DialogTitle>
      <DialogContent>
        <DialogBanner message={banner} />
        <div className={styles.stack}>
          <SegmentedTabs
            fullWidth
            ariaLabel="What to add"
            options={REMINDER_KIND_OPTIONS}
            value={kind}
            onChange={(value) => changeKind(value as ReminderKind)}
          />
          <div className={styles.pair}>
            <div className={styles.wide}>
              <TextField
                fullWidth
                label="Title"
                placeholder={TITLE_HINTS[kind]}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                error={!!errors.title}
                helperText={errors.title}
                disabled={isSaving}
                maxLength={150}
                data-testid="reminder-title"
              />
            </div>
            <SelectField
              fullWidth
              label="Category"
              value={category}
              onValueChange={(value) => changeCategory(value as ReminderCategory)}
              options={categoryOptionsFor(kind)}
              disabled={isSaving}
              data-testid="reminder-category"
            />
            <SelectField
              fullWidth
              label="Repeat"
              value={frequency}
              onValueChange={setFrequency}
              options={REPEAT_OPTIONS}
              disabled={isSaving}
              data-testid="reminder-repeat"
            />
            <DateField
              fullWidth
              label={kind === "bill" ? "Due date" : "Date"}
              value={date}
              onValueChange={setDate}
              error={!!errors.date}
              helperText={errors.date}
              disabled={isSaving}
            />
            {kind === "bill" ? (
              <TextField
                fullWidth
                type="number"
                label="Amount (optional)"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                error={!!errors.amount}
                helperText={errors.amount}
                disabled={isSaving}
                startAdornment={<CurrencyRupeeIcon size="1.25rem" />}
                step="0.01"
                min={0}
              />
            ) : (
              <TimeField
                fullWidth
                hour12
                label="Time (optional)"
                value={time}
                onValueChange={setTime}
                onInvalidChange={setIsTimeInvalid}
                invalid={!!errors.time}
                helperText={errors.time}
                disabled={isSaving}
              />
            )}
            <SelectField
              fullWidth
              label="Telegram alert"
              value={remind}
              onValueChange={setRemind}
              options={REMIND_OPTIONS}
              disabled={isSaving}
            />
            {frequency && (
              <DateField
                fullWidth
                label="Repeat until (optional)"
                value={until}
                onValueChange={setUntil}
                error={!!errors.until}
                helperText={errors.until}
                disabled={isSaving}
              />
            )}
          </div>
          <div className={styles.colors}>
            <span className={styles.colorsLabel}>Colour</span>
            <ColorPicker
              inline
              swatchesOnly
              swatches={SWATCHES}
              value={DUE_COLORS[color ?? REMINDER_CATEGORY_INFO[category].color].value}
              onValueChange={(value) => setColor(colorNamed(value))}
              disabled={isSaving}
            />
          </div>
          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            disabled={isSaving}
          />
        </div>
      </DialogContent>
      <DialogActions>
        <ActionButton variant="outline" onClick={onClose} disabled={isSaving}>
          Cancel
        </ActionButton>
        <ActionButton
          variant="solid"
          onClick={() => void save()}
          disabled={isSaving}
          loading={isSaving}
          data-testid="reminder-save"
        >
          {reminder ? "Save changes" : "Add"}
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default ReminderDialog;
