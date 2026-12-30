"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActionButton,
  DateField,
  DialogActions,
  DialogContent,
  DialogTitle,
  MonthField,
  RadioGroup,
  SelectField,
  TextField,
} from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import MoreOptions from "@/components/Common/AppDialog/MoreOptions";
import CreditCardIcon from "uireload/icons/CreditCardOutlined";
import CurrencyRupeeIcon from "uireload/icons/CurrencyRupee";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly, formatMonthOnly, todayAsDateOnly, todayAsMonth } from "@/helpers/dates";
import { formatPaise, validateMoneyInput } from "@/helpers/money";
import { CARD_PAYMENT_SOURCE_OPTIONS, UPI_APP_OPTIONS } from "@/constants/records";
import { asUpiChoice, isBankMode } from "@/helpers/paymentAccounts";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import { createCardBill, listBanks, updateCardBill } from "@/services/finance/records";
import { deriveBillDates } from "@/components/Cards/cardBillDates";
import BankLogo from "@/components/Cards/BankLogo";
import { CardBillPaymentType } from "@/types/FinanceTypes";
import type { Bank, Card, CardBill } from "@/types/FinanceTypes";

import styles from "./CardBillDialog.module.css";
import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";

type Props = {
  open: boolean;
  card: Card | null;
  /** The bill being edited, or `null` to add one. */
  bill: CardBill | null;
  /** The month a new bill starts on, `YYYY-MM`. The current one by default. */
  initialMonth?: string;
  /** Opens with a full payment chosen, for a bill that is being marked as paid. */
  startPaid?: boolean;
  onClose: () => void;
  /** Called once the bill is saved, so the history and the page totals re-read it. */
  onSaved: () => void;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

/** The choice that is not a payment. */
const NOT_PAID = "";

/** Paise back to the rupees the user types, without a trailing `.00` they did not enter. */
const paiseToInput = (paise: number): string => {
  const rupees = paise / 100;

  return Number.isInteger(rupees) ? String(rupees) : rupees.toFixed(2);
};

/**
 * Add or edit one monthly bill.
 *
 * A hand-built form rather than the generic record dialog, because a bill is not a flat record:
 * its generation and due dates are derived from the card's cycle and are shown live, and the
 * payment is one of the three a card accepts, each with its own amount. The dates themselves are
 * never sent — the API owns them.
 */
const CardBillDialog = ({
  open,
  card,
  bill,
  initialMonth,
  startPaid = false,
  onClose,
  onSaved,
}: Props) => {
  const { authorisedRequest } = useAuth();
  const isEditing = bill !== null;
  // Paid by a later bill's total outstanding payment, so there is no payment to edit here.
  const isSettled = Boolean(bill?.settledByBillId);

  const [month, setMonth] = useState("");
  const [amount, setAmount] = useState("");
  const [minimumDue, setMinimumDue] = useState("");
  const [paymentType, setPaymentType] = useState<string>(NOT_PAID);
  const [totalOutstanding, setTotalOutstanding] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [paymentSource, setPaymentSource] = useState("");
  const [upiApp, setUpiApp] = useState("");
  const [bankId, setBankId] = useState("");
  const [notes, setNotes] = useState("");
  const { items: bankAccounts } = useCachedList<Bank>("banks", (req) =>
    listBanks(req, { limit: 100 }),
  );
  // A debit card draws on an account too.
  const takesBank = paymentSource === "card" || isBankMode(paymentSource);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  // A bill of zero is paid by its amount alone, so it is always paid in full and never asks for
  // a payment date or source. The stored choice only applies to a bill that is not zero.
  const noPaymentDue = validateMoneyInput(amount, { allowZero: true }).paise === 0;
  const effectivePaymentType = noPaymentDue ? CardBillPaymentType.FULL_BILL : paymentType;
  const isPaid = effectivePaymentType !== NOT_PAID;
  const showPaymentFields = isPaid && !isSettled && !noPaymentDue;

  // Reopened, or opened on a different bill, so it must not carry the last one's answers.
  useEffect(() => {
    if (!open) {
      return;
    }

    const payment = bill?.paymentType ?? (startPaid ? CardBillPaymentType.FULL_BILL : NOT_PAID);

    setMonth(bill?.month ?? initialMonth ?? todayAsMonth());
    setAmount(bill ? paiseToInput(bill.amount) : "");
    setMinimumDue(bill?.minimumDue ? paiseToInput(bill.minimumDue) : "");
    setPaymentType(payment);
    setTotalOutstanding(bill?.totalOutstanding ? paiseToInput(bill.totalOutstanding) : "");
    setPaymentDate(bill?.paymentDate ?? (payment === NOT_PAID ? "" : todayAsDateOnly()));
    const stored = asUpiChoice(bill?.paymentSource ?? "", bill?.upiApp);
    setPaymentSource(stored.mode);
    setUpiApp(stored.upiApp);
    setBankId(bill?.bankId ?? "");
    setNotes(bill?.notes ?? "");
    setErrors({});
    setBanner(null);
  }, [bill, initialMonth, open, startPaid]);

  const derived = useMemo(
    () => (card ? deriveBillDates(month, card.billGenerationDay, card.billDueDay) : null),
    [card, month],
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
    (next: string | null) => {
      setMonth(next ?? "");
      clearError("month");
    },
    [clearError],
  );

  const handlePaymentType = useCallback((value: string) => {
    setPaymentType(value);
    setErrors({});

    // Most payments are recorded on the day they are made.
    if (value !== NOT_PAID) {
      setPaymentDate((current) => current || todayAsDateOnly());
    }
  }, []);

  const handleSave = useCallback(async () => {
    if (!card) {
      return;
    }

    const nextErrors: Record<string, string> = {};

    if (!MONTH_PATTERN.test(month)) {
      nextErrors.month = "Choose the statement month.";
    }

    const { paise, error } = validateMoneyInput(amount, { allowZero: true });

    if (error) {
      nextErrors.amount = error;
    }

    const minimum = minimumDue.trim() ? validateMoneyInput(minimumDue) : null;

    if (minimum?.error) {
      nextErrors.minimumDue = minimum.error;
    } else if (minimum?.paise && paise && minimum.paise > paise) {
      nextErrors.minimumDue = "This cannot be more than the bill amount.";
    } else if (!minimum && effectivePaymentType === CardBillPaymentType.MINIMUM_DUE) {
      nextErrors.minimumDue = "Enter the minimum amount due you paid.";
    }

    const outstanding =
      effectivePaymentType === CardBillPaymentType.TOTAL_OUTSTANDING
        ? validateMoneyInput(totalOutstanding)
        : null;

    if (outstanding?.error) {
      nextErrors.totalOutstanding = outstanding.error;
    } else if (outstanding?.paise && paise && outstanding.paise < paise) {
      nextErrors.totalOutstanding = "This cannot be less than the bill amount.";
    }

    if (showPaymentFields) {
      if (!DATE_PATTERN.test(paymentDate)) {
        nextErrors.paymentDate = "Choose the date it was paid.";
      }

      if (!paymentSource) {
        nextErrors.paymentSource = "Choose how the bill was paid.";
      }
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
     * derived from the card by the API, and the third is server-owned. Sending any of them would
     * be rejected. A settled bill sends no payment either, or it would become its own payment.
     * A zero bill is sent as paid in full, dated today unless an earlier date is already stored,
     * with no source, bank or UPI app.
     */
    const payload: Record<string, unknown> = {
      month,
      amount: paise,
      minimumDue: minimum?.paise ?? null,
      ...(isSettled
        ? {}
        : {
            paymentType: isPaid ? effectivePaymentType : null,
            totalOutstanding: outstanding?.paise ?? null,
            paymentDate: isPaid ? paymentDate || todayAsDateOnly() : null,
            paymentSource: showPaymentFields ? paymentSource : null,
            bankId: showPaymentFields && takesBank ? bankId || null : null,
            upiApp: showPaymentFields && paymentSource === "upi" ? upiApp || null : null,
          }),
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
    effectivePaymentType,
    isEditing,
    isPaid,
    isSettled,
    minimumDue,
    month,
    notes,
    onClose,
    onSaved,
    paymentDate,
    paymentSource,
    showPaymentFields,
    takesBank,
    totalOutstanding,
    upiApp,
    bankId,
  ]);

  const paymentOptions = useMemo(() => {
    const amountHint = (input: string): string | undefined => {
      const { paise } = validateMoneyInput(input);

      return paise ? formatPaise(paise) : undefined;
    };

    return [
      { value: NOT_PAID, label: "Not paid yet" },
      {
        value: CardBillPaymentType.MINIMUM_DUE,
        label: "Minimum amount",
        description: amountHint(minimumDue),
      },
      {
        value: CardBillPaymentType.FULL_BILL,
        label: "Full bill amount",
        description: amountHint(amount),
      },
      {
        value: CardBillPaymentType.TOTAL_OUTSTANDING,
        label: "Total outstanding",
        description: amountHint(totalOutstanding),
      },
    ];
  }, [amount, minimumDue, totalOutstanding]);

  return (
    <AppDialog
      open={open}
      onClose={isSaving ? undefined : onClose}
      size="md"
      testId="card-bill-dialog"
      busy={isSaving}
    >
      <DialogTitle>{isEditing ? "Edit bill" : "Add bill"}</DialogTitle>

      <DialogContent>
        <DialogBanner message={banner} testId="card-bill-banner" />

        <div className={formStyles.columns}>
          <DialogPreview
            testId="card-bill-derived"
            icon={
              card ? (
                <BankLogo bankName={card.bankName} size={30} />
              ) : (
                <CreditCardIcon size="1.5rem" />
              )
            }
            title={card?.title ?? "Card bill"}
            subtitle={[card?.maskedNumber, formatMonthOnly(month)].filter(Boolean).join(" · ")}
            amount={formatPaise(validateMoneyInput(amount, { allowZero: true }).paise ?? 0)}
            facts={
              derived
                ? [
                    { label: "Generated", value: formatDateOnly(derived.generationDate) },
                    { label: "Due", value: formatDateOnly(derived.dueDate) },
                  ]
                : []
            }
          />

          <div className={formStyles.stack}>
            <div className={formStyles.pair}>
              <div className={formStyles.wide}>
                <MonthField
                  fullWidth
                  label="Statement month"
                  value={month}
                  onValueChange={handleMonth}
                  disabled={isSaving}
                  invalid={!!errors.month}
                  helperText={errors.month}
                />
              </div>

              <TextField
                fullWidth
                type="number"
                label="Bill amount"
                value={amount}
                onChange={(event) => {
                  const next = event.target.value;

                  // Going from zero to a real amount makes the bill unpaid again, so the payment
                  // a zero bill was given is not carried over. Typing within a non-zero amount
                  // keeps the user's choice.
                  if (
                    noPaymentDue &&
                    (validateMoneyInput(next, { allowZero: true }).paise ?? 0) > 0
                  ) {
                    setPaymentType(NOT_PAID);
                    setPaymentDate("");
                    setPaymentSource("");
                    setUpiApp("");
                    setBankId("");
                    setTotalOutstanding("");
                  }

                  setAmount(next);
                  clearError("amount");
                }}
                error={!!errors.amount}
                helperText={errors.amount}
                reserveHelperSpace
                disabled={isSaving}
                startAdornment={<CurrencyRupeeIcon size="1.25rem" />}
                step="0.01"
                min={0}
                data-testid="card-bill-amount"
              />

              <TextField
                fullWidth
                type="number"
                label="Minimum due"
                value={minimumDue}
                onChange={(event) => {
                  setMinimumDue(event.target.value);
                  clearError("minimumDue");
                }}
                error={!!errors.minimumDue}
                helperText={errors.minimumDue ?? "Optional"}
                reserveHelperSpace
                disabled={isSaving}
                startAdornment={<CurrencyRupeeIcon size="1.25rem" />}
                step="0.01"
                min={0}
                data-testid="card-bill-minimum"
              />
            </div>

            <MoreOptions label="Notes" hasError={!!errors.notes}>
              <TextField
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
                data-testid="card-bill-notes"
              />
            </MoreOptions>
            <p className={formStyles.hint}>
              The dates come from the card. What you pay is added to your expenses on the payment
              date.
            </p>
          </div>
          <div className={formStyles.pair}>
            {isSettled ? (
              <p className={formStyles.wide} data-testid="card-bill-settled">
                Paid together with a later bill, on {formatDateOnly(bill?.paymentDate)}. Edit that
                bill to change the payment.
              </p>
            ) : noPaymentDue ? (
              <p className={formStyles.wide} data-testid="card-bill-zero">
                Nothing to pay. A bill of zero is marked as paid automatically.
              </p>
            ) : (
              <div className={formStyles.wide}>
                <RadioGroup
                  label="Payment"
                  variant="card"
                  columns={2}
                  value={paymentType}
                  onValueChange={handlePaymentType}
                  disabled={isSaving}
                  options={paymentOptions}
                />
              </div>
            )}

            {showPaymentFields ? (
              <>
                {paymentType === CardBillPaymentType.TOTAL_OUTSTANDING ? (
                  <div className={formStyles.wide}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Total outstanding paid"
                      value={totalOutstanding}
                      onChange={(event) => {
                        setTotalOutstanding(event.target.value);
                        clearError("totalOutstanding");
                      }}
                      error={!!errors.totalOutstanding}
                      helperText={
                        errors.totalOutstanding ??
                        "Your bank app shows it. It includes purchases made after the bill."
                      }
                      disabled={isSaving}
                      startAdornment={<CurrencyRupeeIcon size="1.25rem" />}
                      step="0.01"
                      min={0}
                      data-testid="card-bill-outstanding"
                    />
                  </div>
                ) : null}

                <DateField
                  fullWidth
                  label="Payment date"
                  value={paymentDate}
                  onValueChange={(value) => {
                    setPaymentDate(value);
                    clearError("paymentDate");
                  }}
                  disabled={isSaving}
                  error={!!errors.paymentDate}
                  helperText={errors.paymentDate}
                />

                <SelectField
                  fullWidth
                  label="Payment source"
                  value={paymentSource}
                  onValueChange={(value) => {
                    setPaymentSource(value);
                    clearError("paymentSource");
                  }}
                  error={!!errors.paymentSource}
                  helperText={errors.paymentSource}
                  reserveHelperSpace
                  disabled={isSaving}
                  data-testid="card-bill-payment-source"
                  options={CARD_PAYMENT_SOURCE_OPTIONS}
                />

                {paymentSource === "upi" ? (
                  <SelectField
                    fullWidth
                    clearable={upiApp !== ""}
                    label="UPI app (optional)"
                    value={upiApp}
                    onValueChange={setUpiApp}
                    disabled={isSaving}
                    data-testid="card-bill-upi-app"
                    options={UPI_APP_OPTIONS}
                  />
                ) : null}

                {takesBank ? (
                  <SelectField
                    fullWidth
                    clearable={bankId !== ""}
                    label="Bank account (optional)"
                    value={bankId}
                    onValueChange={setBankId}
                    disabled={isSaving}
                    data-testid="card-bill-bank"
                    options={bankAccounts.map((bank) => ({
                      value: bank.id,
                      label: `${bank.name} •••• ${bank.accountLast4}`,
                    }))}
                  />
                ) : null}
              </>
            ) : null}
          </div>
        </div>
      </DialogContent>

      <DialogActions className={styles.actions}>
        <ActionButton
          variant="outline"
          onClick={onClose}
          disabled={isSaving}
          data-testid="card-bill-cancel"
        >
          Cancel
        </ActionButton>
        <ActionButton
          variant="solid"
          onClick={() => {
            void handleSave();
          }}
          disabled={isSaving}
          data-testid="card-bill-save"
          loading={isSaving}
        >
          {isEditing ? "Save changes" : "Add bill"}
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default CardBillDialog;
