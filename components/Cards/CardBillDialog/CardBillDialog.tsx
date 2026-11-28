"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import CurrencyRupee from "@mui/icons-material/CurrencyRupee";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly, formatMonthOnly, todayAsMonth } from "@/helpers/dates";
import { validateMoneyInput } from "@/helpers/money";
import { CARD_PAYMENT_SOURCE_OPTIONS } from "@/constants/records";
import { createCardBill, updateCardBill } from "@/services/finance/records";
import { deriveBillDates } from "@/components/Cards/cardBillDates";
import BankLogo from "@/components/Cards/BankLogo";
import type { Card, CardBill } from "@/types/FinanceTypes";

import styles from "./CardBillDialog.module.css";

type Props = {
  open: boolean;
  card: Card | null;
  /** The bill being edited, or `null` to add one. */
  bill: CardBill | null;
  onClose: () => void;
  /** Called once the bill is saved, so the history and the page totals re-read it. */
  onSaved: () => void;
};

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

/** Paise back to the rupees the user types, without a trailing `.00` they did not enter. */
const paiseToInput = (paise: number): string => {
  const rupees = paise / 100;

  return Number.isInteger(rupees) ? String(rupees) : rupees.toFixed(2);
};

/**
 * Add or edit one monthly bill.
 *
 * A hand-built form rather than the generic record dialog, because a bill is not a flat record:
 * its generation and due dates are derived from the card's cycle and are shown live, and its
 * paid state is a pair of fields that must agree. The dates themselves are never sent — the API
 * owns them.
 */
const CardBillDialog = ({ open, card, bill, onClose, onSaved }: Props) => {
  const { authorisedRequest } = useAuth();
  const isEditing = bill !== null;

  const [month, setMonth] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [paymentSource, setPaymentSource] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Reopened, or opened on a different bill, so it must not carry the last one's answers.
  useEffect(() => {
    if (!open) {
      return;
    }

    setMonth(bill?.month ?? todayAsMonth());
    setAmount(bill ? paiseToInput(bill.amount) : "");
    setPaymentDate(bill?.paymentDate ?? "");
    setPaymentSource(bill?.paymentSource ?? "");
    setNotes(bill?.notes ?? "");
    setErrors({});
    setBanner(null);
  }, [bill, open]);

  const derived = useMemo(
    () => (card ? deriveBillDates(month, card.billGenerationDay, card.billDueDay) : null),
    [card, month]
  );

  const clearError = useCallback((field: string) => {
    setErrors((current) => {
      if (!(field in current)) {
        return current;
      }

      const { [field]: _removed, ...rest } = current;

      return rest;
    });
  }, []);

  const handleMonth = useCallback(
    (next: Dayjs | null) => {
      setMonth(next ? next.format("YYYY-MM") : "");
      clearError("month");
    },
    [clearError]
  );

  const handlePaymentDate = useCallback(
    (next: Dayjs | null) => {
      const value = next ? next.format("YYYY-MM-DD") : "";
      setPaymentDate(value);

      // Clearing the date makes the bill pending, and a source without a date describes a
      // payment that cannot be reconciled — so the pair is cleared together.
      if (!value) {
        setPaymentSource("");
      }

      clearError("paymentDate");
      clearError("paymentSource");
    },
    [clearError]
  );

  const handlePaymentSource = useCallback(
    (value: string) => {
      setPaymentSource(value);

      // Choosing "not paid yet" is the same statement as clearing the date.
      if (!value) {
        setPaymentDate("");
      }

      clearError("paymentSource");
      clearError("paymentDate");
    },
    [clearError]
  );

  const handleSave = useCallback(async () => {
    if (!card) {
      return;
    }

    const nextErrors: Record<string, string> = {};

    if (!MONTH_PATTERN.test(month)) {
      nextErrors.month = "Choose the statement month.";
    }

    const { paise, error } = validateMoneyInput(amount);

    if (error) {
      nextErrors.amount = error;
    }

    const hasDate = paymentDate.length > 0;
    const hasSource = paymentSource.length > 0;

    if (hasDate && !hasSource) {
      nextErrors.paymentSource = "Choose how the bill was paid.";
    }

    if (!hasDate && hasSource) {
      nextErrors.paymentDate = "Choose the date it was paid.";
    }

    if (Object.keys(nextErrors).length > 0 || paise === undefined) {
      setErrors(nextErrors);

      return;
    }

    setIsSaving(true);
    setBanner(null);
    setErrors({});

    /*
     * `generationDate`, `dueDate` and `expenseId` are absent on purpose: the first two are
     * derived from the card by the API, and the third is server-owned for the future
     * `/expenses` mirror. Sending any of them would be rejected.
     */
    const payload: Record<string, unknown> = {
      month,
      amount: paise,
      paymentDate: hasDate ? paymentDate : null,
      paymentSource: hasSource ? paymentSource : null,
      notes: notes.trim() ? notes.trim() : null,
    };

    try {
      if (isEditing && bill) {
        await updateCardBill(authorisedRequest, card.id, bill.id, payload);
      } else {
        await createCardBill(authorisedRequest, card.id, payload);
      }

      onClose();
      onSaved();
    } catch (thrown) {
      const copy = getAuthErrorCopy(thrown);
      setBanner(copy.banner);
      setErrors(copy.fields);
    } finally {
      setIsSaving(false);
    }
  }, [
    amount,
    authorisedRequest,
    bill,
    card,
    isEditing,
    month,
    notes,
    onClose,
    onSaved,
    paymentDate,
    paymentSource,
  ]);

  return (
    <Dialog
      open={open}
      onClose={isSaving ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      data-testid="card-bill-dialog"
    >
      <DialogTitle>{isEditing ? "Edit bill" : "Add bill"}</DialogTitle>

      <DialogContent>
        {banner && (
          <Alert severity="error" sx={{ mb: 2 }} data-testid="card-bill-banner">
            {banner}
          </Alert>
        )}

        <div className={styles.derived} data-testid="card-bill-derived">
          <p className={styles.derivedTitle}>
            {card ? (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <BankLogo bankName={card.bankName} size={18} />
                <span>{card.title} · {card.maskedNumber}</span>
              </span>
            ) : (
              "Bill dates"
            )}
          </p>
          <dl className={styles.derivedGrid}>
            <div>
              <dt>Statement</dt>
              <dd>{formatMonthOnly(month)}</dd>
            </div>
            <div>
              <dt>Generated</dt>
              <dd>{derived ? formatDateOnly(derived.generationDate) : "-"}</dd>
            </div>
            <div>
              <dt>Due</dt>
              <dd>{derived ? formatDateOnly(derived.dueDate) : "-"}</dd>
            </div>
          </dl>
        </div>

        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <div className={styles.grid}>
            <DatePicker
              label="Statement month"
              views={["year", "month"]}
              openTo="year"
              format="MMMM YYYY"
              value={month ? dayjs(`${month}-01`) : null}
              onChange={handleMonth}
              disabled={isSaving}
              slotProps={{
                textField: {
                  size: "small",
                  fullWidth: true,
                  error: !!errors.month,
                  helperText: errors.month ?? " ",
                },
              }}
            />

            <TextField
              size="small"
              fullWidth
              type="number"
              label="Bill amount"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value);
                clearError("amount");
              }}
              error={!!errors.amount}
              helperText={errors.amount ?? " "}
              disabled={isSaving}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <CurrencyRupee fontSize="small" />
                    </InputAdornment>
                  ),
                },
                htmlInput: { step: "0.01", min: 0, "data-testid": "card-bill-amount" },
              }}
            />

            <DatePicker
              label="Payment date"
              format="DD/MM/YYYY"
              value={paymentDate ? dayjs(paymentDate) : null}
              onChange={handlePaymentDate}
              disabled={isSaving}
              slotProps={{
                textField: {
                  size: "small",
                  fullWidth: true,
                  error: !!errors.paymentDate,
                  helperText: errors.paymentDate ?? " ",
                },
              }}
            />

            <TextField
              size="small"
              fullWidth
              select
              label="Payment source"
              value={paymentSource}
              onChange={(event) => handlePaymentSource(event.target.value)}
              error={!!errors.paymentSource}
              helperText={errors.paymentSource ?? " "}
              disabled={isSaving}
              slotProps={{ htmlInput: { "data-testid": "card-bill-payment-source" } }}
            >
              <MenuItem value="">Not paid yet</MenuItem>
              {CARD_PAYMENT_SOURCE_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>

            <div className={styles.fullWidth}>
              <TextField
                size="small"
                fullWidth
                multiline
                minRows={2}
                label="Notes"
                value={notes}
                onChange={(event) => {
                  setNotes(event.target.value);
                  clearError("notes");
                }}
                disabled={isSaving}
                slotProps={{ htmlInput: { "data-testid": "card-bill-notes" } }}
              />
            </div>
          </div>
        </LocalizationProvider>

        <p className={styles.helper}>
          Leave the payment date and source blank while the bill is unpaid. A paid bill can be
          mirrored into that month&apos;s expenses later.
        </p>
      </DialogContent>

      <DialogActions className={styles.actions}>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={onClose}
          disabled={isSaving}
          data-testid="card-bill-cancel"
        >
          Cancel
        </button>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => {
            void handleSave();
          }}
          disabled={isSaving}
          data-testid="card-bill-save"
        >
          {isSaving && <CircularProgress size={16} thickness={5} aria-label="Saving" />}
          {isEditing ? "Save changes" : "Add bill"}
        </button>
      </DialogActions>
    </Dialog>
  );
};

export default CardBillDialog;
