"use client";

import { useState } from "react";
import {
  ActionButton,
  DateField,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import ReceiptIcon from "uireload/icons/ReceiptLongOutlined";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly, isDateOnly, todayAsDateOnly } from "@/helpers/dates";
import { formatPaise, validateMoneyInput } from "@/helpers/money";

import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";

/**
 * One field of a transaction form. `money` is rupees typed and paise returned; `count` is a
 * whole number; `units` allows three decimals (fund units); `date` is `YYYY-MM-DD`.
 */
export type TransactionField = {
  name: string;
  label: string;
  kind: "date" | "money" | "count" | "units";
  optional?: boolean;
  /** For `money`: zero is a valid answer (charges). */
  allowZero?: boolean;
  /** For `count`: the largest value allowed. */
  max?: number;
  min?: number;
  helper?: string;
  initial?: string;
};

export type TransactionValues = Record<string, string | number | undefined>;

type Props = {
  open: boolean;
  title: string;
  /** The share or fund it belongs to. */
  name?: string;
  intro?: string;
  fields: TransactionField[];
  submitLabel: string;
  testId?: string;
  onClose: () => void;
  /** Throws to show the server's message in the dialog. */
  onSubmit: (values: TransactionValues) => Promise<void>;
};

const UNITS_PATTERN = /^\d+(\.\d{1,3})?$/;

export const parseField = (
  field: TransactionField,
  raw: string,
): { value?: string | number; error?: string } => {
  const text = raw.trim().replace(/,/g, "");
  if (text === "") {
    return field.optional ? {} : { error: "Required." };
  }
  switch (field.kind) {
    case "date":
      if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return { error: "Pick a date." };
      if (text > todayAsDateOnly()) {
        return { error: "The date cannot be in the future." };
      }
      return { value: text };
    case "money": {
      const parsed = validateMoneyInput(text, {
        allowZero: field.allowZero ?? false,
      });
      return parsed.error ? { error: parsed.error } : { value: parsed.paise };
    }
    case "count": {
      const value = Number(text);
      const min = field.min ?? 1;
      if (!Number.isInteger(value) || value < min) {
        return { error: `Enter a whole number from ${min}.` };
      }
      if (field.max !== undefined && value > field.max) {
        return { error: `At most ${field.max}.` };
      }
      return { value };
    }
    case "units": {
      if (!UNITS_PATTERN.test(text) || Number(text) <= 0) {
        return { error: "Enter units with up to three decimals." };
      }
      return { value: Number(text) };
    }
    default:
      return {};
  }
};

const labelOf = (field: TransactionField): string =>
  field.optional ? `${field.label} (optional)` : field.label;

/** The longest label that fits in half of a phone. */
const MAX_SHORT_LABEL = 16;

/** The fields that share a row: two in succession whose labels are short. */
const pairedFields = (fields: TransactionField[]): Set<string> => {
  const paired = new Set<string>();
  fields.forEach((field, index) => {
    const previous = fields[index - 1];
    if (!previous || paired.has(previous.name)) return;
    if ([previous, field].every((one) => labelOf(one).length <= MAX_SHORT_LABEL)) {
      paired.add(previous.name).add(field.name);
    }
  });

  return paired;
};

/** A small form for one transaction: a sale, dividend, redemption or SIP. */
const TransactionDialog = ({
  open,
  title,
  name = title,
  intro,
  fields,
  submitLabel,
  testId,
  onClose,
  onSubmit,
}: Props) => {
  const [raw, setRaw] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      fields.map((field) => [
        field.name,
        field.initial ?? (field.kind === "date" && !field.optional ? todayAsDateOnly() : ""),
      ]),
    ),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const nextErrors: Record<string, string> = {};
    const values: TransactionValues = {};
    for (const field of fields) {
      const parsed = parseField(field, raw[field.name] ?? "");
      if (parsed.error) nextErrors[field.name] = parsed.error;
      else values[field.name] = parsed.value;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setBusy(true);
    setBanner(null);
    try {
      await onSubmit(values);
    } catch (thrown) {
      setBanner(getAuthErrorCopy(thrown).banner ?? "That could not be saved. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const paired = pairedFields(fields);
  const numberIn = (fieldName: string): number | undefined => {
    const field = fields.find((one) => one.name === fieldName);
    const value = field && parseField(field, raw[fieldName] ?? "").value;

    return typeof value === "number" ? value : undefined;
  };
  // A sale is typed as a price per share, everything else as the whole amount.
  const price = numberIn("price");
  const quantity = numberIn("quantity");
  const total =
    price !== undefined && quantity !== undefined ? price * quantity : numberIn("amount");

  return (
    <AppDialog
      open={open}
      onClose={busy ? undefined : onClose}
      busy={busy}
      size="xs"
      testId={testId}
    >
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <div className={formStyles.stack}>
          <DialogBanner message={banner} />
          <DialogPreview
            icon={<ReceiptIcon size="1.5rem" aria-hidden="true" />}
            title={name}
            subtitle={submitLabel}
            amount={total === undefined ? undefined : formatPaise(total)}
            facts={fields
              .filter((field) => field.kind === "date" && isDateOnly(raw[field.name] ?? ""))
              .map((field) => ({ label: field.label, value: formatDateOnly(raw[field.name]) }))}
          />
          {intro ? <p className={formStyles.hint}>{intro}</p> : null}
          <div className={formStyles.pair}>
            {fields.map((field) => {
              const shared = {
                label: labelOf(field),
                value: raw[field.name] ?? "",
                disabled: busy,
                error: Boolean(errors[field.name]),
                helperText: errors[field.name] ?? field.helper,
                "data-testid": `field-${field.name}`,
              };
              const change = (value: string) =>
                setRaw((current) => ({ ...current, [field.name]: value }));

              return (
                <div
                  key={field.name}
                  className={paired.has(field.name) ? undefined : formStyles.wide}
                >
                  {field.kind === "date" ? (
                    <DateField fullWidth onValueChange={change} {...shared} />
                  ) : (
                    <TextField
                      fullWidth
                      inputMode="decimal"
                      onChange={(event) => change(event.target.value)}
                      {...shared}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </DialogContent>
      <DialogActions>
        <ActionButton variant="outline" onClick={onClose} disabled={busy}>
          Cancel
        </ActionButton>
        <ActionButton variant="solid" onClick={() => void submit()} disabled={busy} loading={busy}>
          {submitLabel}
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default TransactionDialog;
