"use client";

import { useState } from "react";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import TextField from "@mui/material/TextField";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import { FormStack } from "@/components/Workspace";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { todayAsDateOnly } from "@/helpers/dates";
import { validateMoneyInput } from "@/helpers/money";

import shared from "../Stocks.module.css";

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

/** A small form for one transaction: a sale, dividend, redemption or SIP. */
const TransactionDialog = ({
  open,
  title,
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
        field.initial ??
          (field.kind === "date" && !field.optional ? todayAsDateOnly() : ""),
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
      setBanner(
        getAuthErrorCopy(thrown).banner ??
          "That could not be saved. Try again.",
      );
    } finally {
      setBusy(false);
    }
  };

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
        <FormStack>
          <DialogBanner message={banner} />
          {intro ? <p className={shared.muted}>{intro}</p> : null}
          {fields.map((field) => (
            <TextField
              key={field.name}
              label={field.optional ? `${field.label} (optional)` : field.label}
              size="small"
              type={field.kind === "date" ? "date" : "text"}
              inputMode={field.kind === "date" ? undefined : "decimal"}
              value={raw[field.name] ?? ""}
              disabled={busy}
              onChange={(event) =>
                setRaw((current) => ({
                  ...current,
                  [field.name]: event.target.value,
                }))
              }
              error={Boolean(errors[field.name])}
              helperText={errors[field.name] ?? field.helper}
              slotProps={{
                inputLabel:
                  field.kind === "date" ? { shrink: true } : undefined,
                htmlInput: { "data-testid": `field-${field.name}` },
              }}
            />
          ))}
        </FormStack>
      </DialogContent>
      <div className={shared.actions}>
        <button
          type="button"
          className={shared.secondaryButton}
          onClick={onClose}
          disabled={busy}
        >
          Cancel
        </button>
        <button
          type="button"
          className={shared.primaryButton}
          disabled={busy}
          onClick={() => void submit()}
        >
          {busy ? "Saving…" : submitLabel}
        </button>
      </div>
    </AppDialog>
  );
};

export default TransactionDialog;
