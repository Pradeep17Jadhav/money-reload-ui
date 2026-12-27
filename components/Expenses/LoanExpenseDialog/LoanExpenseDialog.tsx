"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActionButton,
  Checkbox,
  DialogActions,
  DialogContent,
  DialogTitle,
  RadioGroup,
  SelectField,
  TextField,
} from "@/components/Elements";
import dayjs from "dayjs";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import BankIcon from "uireload/icons/BankOutlined";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import MoreOptions from "@/components/Common/AppDialog/MoreOptions";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatPaise } from "@/helpers/money";
import { listBanks, listLoans, listExpenses, updateExpense } from "@/services/finance/records";
import {
  MAX_PAGE_LIMIT,
  PAYMENT_FORM_OPTIONS,
  UPI_APP_OPTIONS,
  labelForEnumValue,
} from "@/constants/records";
import { CellStack } from "@/components/Records/RecordTable/RecordTable";
import { CARD_PAYMENT_MODES } from "@/components/Expenses/ExpenseConfig";
import { asUpiChoice, isBankMode } from "@/helpers/paymentAccounts";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import { useImportedLoanFigures } from "@/components/Loans/useImportedLoanFigures";
import { ExpenseCategory, InstallmentStatus, RecurrenceFrequency } from "@/types/FinanceTypes";
import type { Bank, Expense, Loan, PaymentMode } from "@/types/FinanceTypes";

import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";
import styles from "./LoanExpenseDialog.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Called once the expense is saved, so the list can re-read it. */
  onSaved: () => void;
  /**
   * The loan instalment being edited.
   *
   * There is no create mode: installments are put into the expense tracker automatically for a
   * month, so this dialog is only ever the way to correct one that is already stored.
   */
  expense: Expense;
};

type TypedField = "title" | "paymentMode" | "upiApp" | "bankId" | "isEssential" | "notes";

const LoanExpenseDialog = ({ open, onClose, onSaved, expense }: Props) => {
  const { authorisedRequest } = useAuth();

  const [loans, setLoans] = useState<Loan[]>([]);
  const [alreadyRecorded, setAlreadyRecorded] = useState<Set<string>>(new Set());
  const [isLoadingLoans, setIsLoadingLoans] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [values, setValues] = useState<Record<TypedField, string | boolean>>({
    title: "",
    paymentMode: "",
    upiApp: "",
    bankId: "",
    isEssential: false,
    notes: "",
  });
  const [errors, setErrors] = useState<Partial<Record<TypedField, string>>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  /** `""` while the instalment is still due, otherwise a completion mark. */
  const [installmentStatus, setInstallmentStatus] = useState<string>("");

  const { figuresFor } = useImportedLoanFigures(loans, 0);
  const { items: bankAccounts } = useCachedList<Bank>("banks", (req) =>
    listBanks(req, { limit: 100 }),
  );

  // Reopened, or opened on a different expense, so it must not carry the last one's answers.
  useEffect(() => {
    if (!open) {
      return;
    }

    setSelectedId(expense.loanId ?? "");
    setInstallmentStatus(expense.installmentStatus ?? "");
    setValues({
      title: expense.title,
      paymentMode: asUpiChoice(expense.paymentMode, expense.upiApp).mode,
      upiApp: asUpiChoice(expense.paymentMode, expense.upiApp).upiApp,
      bankId: expense.bankId ?? "",
      isEssential: expense.isEssential,
      notes: expense.notes ?? "",
    });
    setErrors({});
    setBanner(null);
  }, [expense, open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    let cancelled = false;
    const today = dayjs();

    const run = async () => {
      setIsLoadingLoans(true);
      setListError(null);

      try {
        /*
         * The loans, and the loans that already have an instalment recorded *for this month*.
         *
         * Scoped to the month deliberately. "Already added" cannot mean "ever added": an
         * instalment is a monthly thing, so a loan recorded in March has to come back in
         * April or the user could only ever record one per loan, ever. Last month's row stays
         * where it is, and this month's is what gets replaced.
         *
         * The expense being edited is excluded from its own filter — otherwise opening it to
         * correct a typo would hide the very loan it is about.
         */
        const [loanList, monthExpenses] = await Promise.all([
          listLoans(authorisedRequest, { limit: MAX_PAGE_LIMIT }),
          listExpenses(authorisedRequest, {
            from: today.startOf("month").format("YYYY-MM-DD"),
            to: today.endOf("month").format("YYYY-MM-DD"),
            limit: MAX_PAGE_LIMIT,
          }),
        ]);

        if (cancelled) {
          return;
        }

        setLoans(loanList.items);
        setAlreadyRecorded(
          new Set(
            monthExpenses.items
              .filter((item) => item.id !== expense.id && typeof item.loanId === "string")
              .map((item) => item.loanId as string),
          ),
        );
      } catch (thrown) {
        if (!cancelled) {
          setListError(getAuthErrorCopy(thrown).banner);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingLoans(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [authorisedRequest, expense.id, open]);

  /**
   * Loans worth offering: ones with an instalment, and ones not already recorded this month.
   *
   * A loan already on this month's list is left out rather than disabled, so the user is not
   * offered something that would create a duplicate. Nothing is said about what was left out —
   * the list shows what is available, and a loan reappears next month on its own.
   */
  const { selectable, alreadyDone } = useMemo(() => {
    const payable: Loan[] = [];
    const recorded: Loan[] = [];

    for (const loan of loans) {
      const { emiAmount } = figuresFor(loan);

      if (emiAmount === null || emiAmount <= 0) {
        continue;
      }

      if (alreadyRecorded.has(loan.id)) {
        recorded.push(loan);
      } else {
        payable.push(loan);
      }
    }

    return { selectable: payable, alreadyDone: recorded };
  }, [alreadyRecorded, figuresFor, loans]);

  const selectedLoan = useMemo(
    () => selectable.find((loan) => loan.id === selectedId) ?? null,
    [selectable, selectedId],
  );

  /**
   * What the loan says this costs, and which month it belongs to.
   *
   * Shown rather than asked for. The month is **not** an input: an instalment belongs to the
   * month the schedule says it falls due, and a loan that has not started yet is read at its
   * own first month rather than at today — dating it into a month it is not payable in would
   * book an instalment that has not happened.
   */
  const derived = useMemo(() => {
    if (!selectedLoan) {
      return null;
    }

    const { emiAmount, startDate, activeMonth } = figuresFor(selectedLoan);

    if (!emiAmount || emiAmount <= 0) {
      return null;
    }

    const today = dayjs();
    const loanStart = dayjs(startDate);
    const month = activeMonth
      ? dayjs(`${activeMonth}-01`)
      : today.isBefore(loanStart, "month")
        ? loanStart
        : today;

    return {
      amount: emiAmount,
      date: month.format("YYYY-MM-DD"),
      month: month.format("MMMM YYYY"),
    };
  }, [figuresFor, selectedLoan]);

  const handleChange = useCallback((field: TypedField, value: string | boolean) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }
      const { [field]: _cleared, ...rest } = current;

      return rest;
    });
  }, []);

  const handleSave = useCallback(async () => {
    const nextErrors: Partial<Record<TypedField, string>> = {};
    const title = String(values.title).trim();

    if (!title) {
      nextErrors.title = "Give this expense a name.";
    }

    const paymentMode = String(values.paymentMode);

    if (!paymentMode) {
      nextErrors.paymentMode = "How was this paid?";
    }

    // A card payment must name its card. The bank account is optional: the one chosen here, or
    // else the account the selected loan is paid from.
    const selectedLoan = loans.find((loan) => loan.id === selectedId);
    const needsCard = (CARD_PAYMENT_MODES as readonly string[]).includes(paymentMode);
    const bankId = isBankMode(paymentMode)
      ? String(values.bankId) || (expense.bankId ? null : (selectedLoan?.bankId ?? null))
      : needsCard
        ? expense.bankId
        : null;
    const cardId = needsCard ? (expense.cardId ?? null) : null;
    const upiApp = paymentMode === "upi" ? String(values.upiApp) || null : null;

    if (paymentMode && needsCard && !cardId) {
      nextErrors.paymentMode =
        "This mode needs a card. Pick another mode, or set the card in the expense form.";
    }

    if (!derived) {
      setBanner("Pick a loan to record an instalment for.");

      return;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);

      return;
    }

    setIsSaving(true);
    setBanner(null);

    /*
     * The fields a loan cannot answer. Everything about the loan itself — amount, category,
     * which kind of loan — is deliberately absent: it is read from the loan on every read, so
     * storing a copy would be a second source of truth that goes stale the moment the
     * calculation is re-rated.
     *
     * `date` is the one figure sent rather than asked for. It is structural — the API indexes,
     * date-filters and sorts on it — and it is always the month the loan's own schedule says
     * this instalment falls due, so it cannot disagree with the amount resolved from it.
     */
    const payload: Record<string, unknown> = {
      title,
      date: derived.date,
      paymentMode: paymentMode as PaymentMode,
      bankId,
      cardId,
      upiApp,
      isEssential: values.isEssential === true,
      loanId: selectedId.length > 0 ? selectedId : null,
      // Only an instalment on a loan carries a completion mark; the API refuses one otherwise.
      installmentStatus:
        selectedId.length > 0 && installmentStatus !== ""
          ? (installmentStatus as InstallmentStatus)
          : null,
      ...(String(values.notes).trim() ? { notes: String(values.notes).trim() } : {}),
    };

    /*
     * Only for a linked expense, and only the two recurrence flags — an instalment is a
     * standing monthly payment, so there is nothing to ask. `amount`, `category` and
     * `installmentType` are absent from the payload above and must stay absent: the API
     * refuses them beside a `loanId`, and rightly so.
     */
    if (selectedId.length > 0) {
      payload["isRecurring"] = true;
      payload["recurrenceFrequency"] = RecurrenceFrequency.MONTHLY;
    }

    try {
      await updateExpense(authorisedRequest, expense.id, payload);

      onClose();
      onSaved();
    } catch (thrown) {
      const copy = getAuthErrorCopy(thrown);
      setBanner(copy.banner);
      setErrors(copy.fields as Partial<Record<TypedField, string>>);
    } finally {
      setIsSaving(false);
    }
  }, [
    authorisedRequest,
    derived,
    expense,
    installmentStatus,
    loans,
    onClose,
    onSaved,
    selectedId,
    values,
  ]);

  return (
    <AppDialog open={open} onClose={onClose} testId="loan-expense-dialog">
      <DialogTitle>Edit loan instalment</DialogTitle>

      <DialogContent>
        <DialogBanner message={banner} testId="loan-expense-banner" />

        <div className={formStyles.stack}>
          {/* What the loan says this costs. The month is stored; the figure is read from the loan. */}
          {derived && (
            <DialogPreview
              testId="expense-derived"
              icon={<BankIcon size="1.5rem" aria-hidden="true" />}
              title={selectedLoan?.title}
              subtitle={labelForEnumValue(ExpenseCategory.INSTALLMENT)}
              amount={formatPaise(derived.amount)}
              facts={[{ label: "Month", value: derived.month }]}
            />
          )}

          <RadioGroup
            label="Status"
            orientation="horizontal"
            columns={3}
            value={installmentStatus}
            onValueChange={setInstallmentStatus}
            disabled={isSaving}
            options={[
              { value: "", label: "Due" },
              { value: InstallmentStatus.COMPLETED, label: "Completed" },
              { value: InstallmentStatus.NOT_REQUIRED, label: "Not required" },
            ]}
          />

          <div>
            {/*
  The loan's **title**, not its lender. One bank issues many loans, so the
  lender does not tell a user's own loans apart — the title is the name they
  gave this one. The lender stays as the quieter second line, both because it
  is the other half of what identifies a loan elsewhere in the app and because
  two loans can legitimately share a title.
*/}
            <SelectField
              id="expense-loan"
              label="Loan"
              fullWidth
              error={!!listError}
              value={selectedId}
              onValueChange={setSelectedId}
              disabled={isLoadingLoans || selectable.length === 0}
              data-testid="expense-loan-select"
              options={selectable.map((loan) => ({
                value: loan.id,
                textValue: loan.title,
                label: <CellStack primary={loan.title} secondary={loan.lender} />,
              }))}
            />
            {listError && (
              <p className={styles.error} role="alert">
                {listError}
              </p>
            )}
            {!isLoadingLoans && !listError && selectable.length === 0 && (
              <p className={formStyles.hint} data-testid="expense-no-loans">
                {alreadyDone.length > 0
                  ? "Every loan with an instalment is already recorded for this month."
                  : "No loans with a monthly instalment. Record this payment as an ordinary expense instead."}
              </p>
            )}
          </div>

          {/*
           * Title and payment mode share a row. Title used to be rendered a second time on its
           * own above this grid — two inputs bound to one value, under one `data-testid`, so
           * typing in either updated both and neither could be addressed unambiguously. One
           * field, in the grid beside the mode it belongs with.
           */}
          <div className={formStyles.stack}>
            <TextField
              fullWidth
              required
              label="Title"
              value={String(values.title)}
              onChange={(event) => handleChange("title", event.target.value)}
              error={!!errors.title}
              helperText={errors.title}
              reserveHelperSpace
              disabled={isSaving}
              data-testid="expense-title"
            />

            <SelectField
              fullWidth
              required
              label="Payment mode"
              value={String(values.paymentMode)}
              onValueChange={(value) => handleChange("paymentMode", value)}
              error={!!errors.paymentMode}
              helperText={errors.paymentMode}
              reserveHelperSpace
              disabled={isSaving}
              data-testid="expense-mode"
              options={PAYMENT_FORM_OPTIONS}
            />

            {values.paymentMode === "upi" && (
              <SelectField
                fullWidth
                clearable={values.upiApp !== ""}
                label="UPI app"
                value={String(values.upiApp)}
                onValueChange={(value) => handleChange("upiApp", value)}
                disabled={isSaving}
                data-testid="expense-upi-app"
                options={UPI_APP_OPTIONS}
              />
            )}

            {isBankMode(String(values.paymentMode)) && (
              <SelectField
                fullWidth
                clearable={values.bankId !== ""}
                label="Bank account"
                value={String(values.bankId)}
                onValueChange={(value) => handleChange("bankId", value)}
                disabled={isSaving}
                data-testid="expense-bank"
                options={bankAccounts.map((bank) => ({
                  value: bank.id,
                  label: `${bank.name} •••• ${bank.accountLast4}`,
                }))}
              />
            )}
          </div>

          <Checkbox
            checked={values.isEssential === true}
            onCheckedChange={(checked) => handleChange("isEssential", checked)}
            disabled={isSaving}
            label="Essential"
          />

          <MoreOptions label="Notes" hasError={!!errors.notes}>
            <TextField
              fullWidth
              multiline
              minRows={2}
              label="Notes"
              value={String(values.notes)}
              onChange={(event) => handleChange("notes", event.target.value)}
              disabled={isSaving}
              data-testid="expense-notes"
            />
          </MoreOptions>
        </div>
      </DialogContent>

      <DialogActions className={styles.actions}>
        <ActionButton
          variant="outline"
          onClick={onClose}
          disabled={isSaving}
          data-testid="expense-cancel"
        >
          Cancel
        </ActionButton>
        <ActionButton
          variant="solid"
          onClick={() => {
            void handleSave();
          }}
          disabled={isSaving}
          data-testid="expense-save"
          loading={isSaving}
        >
          Save changes
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default LoanExpenseDialog;
