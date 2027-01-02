"use client";

import { useEffect, useMemo, useRef } from "react";
import CurrencyRupeeIcon from "uireload/icons/CurrencyRupee";
import type { DialogPreviewProps } from "@/components/Common/AppDialog/DialogPreview";
import RecordDialog from "@/components/Records/RecordDialog/RecordDialog";
import RecordForm from "@/components/Records/RecordForm/RecordForm";
import { formatDateOnly, isDateOnly, todayAsDateOnly } from "@/helpers/dates";
import { formatPaise, validateMoneyInput } from "@/helpers/money";
import { usePaymentFields } from "@/hooks/Finance/usePaymentFields";
import { useRecordsScreen } from "@/hooks/Finance/useRecordsScreen";
import { createExpense, deleteExpense, updateExpense } from "@/services/finance/records";
import type { CreateExpensePayload, Expense } from "@/types/FinanceTypes";
import type { FieldConfig, FormValues } from "@/types/RecordFormTypes";

type Props = {
  /** The loan without fixed instalments being paid. */
  loan: { id: string; title: string };
  /** The scheduled day being paid, `YYYY-MM-DD`, when there is one. */
  dueDate?: string;
  /** Integer paise to start the amount with. */
  expectedAmount?: number | null;
  onClose: () => void;
  onPaid: (expense: Expense) => void;
};

const PAYMENT_FIELDS = ["amount", "date", "paymentMode", "upiApp", "cardId", "bankId", "notes"];

/** Records a payment of a flexible loan, as an expense linked to it. */
const LoanPaymentDialog = ({ loan, dueDate, expectedAmount = null, onClose, onPaid }: Props) => {
  const { fields: paymentFields, upiCardIds } = usePaymentFields(PAYMENT_FIELDS);
  const fields = useMemo<FieldConfig[]>(() => {
    const [amount, ...rest] = paymentFields;

    return [amount, { kind: "money", name: "interestAmount", label: "of which interest" }, ...rest];
  }, [paymentFields]);
  // Memoised, so that `openCreate` keeps its identity and the form is opened once.
  const createDefaults = useMemo<FormValues>(
    () => ({
      date: todayAsDateOnly(),
      amount: expectedAmount === null ? "" : String(expectedAmount / 100),
    }),
    [expectedAmount],
  );

  const screen = useRecordsScreen<Expense>({
    fields,
    crossFieldRules: [
      {
        fields: ["amount", "interestAmount"],
        isValid: (values) => Number(values.interestAmount || 0) <= Number(values.amount || 0),
        message: "Interest cannot be more than the amount.",
        attachTo: "interestAmount",
      },
    ],
    createDefaults,
    recordToValues: () => ({}),
    getId: (expense) => expense.id,
    create: async (request, payload) => {
      const { bankId, ...rest } = payload;
      // A UPI payment on a credit card is picked from the account list, and saved as that card.
      const account =
        typeof bankId !== "string" ? {} : upiCardIds.has(bankId) ? { cardId: bankId } : { bankId };
      const expense = await createExpense(request, {
        ...rest,
        ...account,
        title: `${loan.title} payment`,
        loanId: loan.id,
        ...(dueDate ? { loanDueDate: dueDate } : {}),
      } as CreateExpensePayload);
      onPaid(expense);

      return expense;
    },
    update: (request, id, payload) => updateExpense(request, id, payload),
    remove: deleteExpense,
    onMutated: () => undefined,
  });
  const { openCreate } = screen;

  const isOpened = useRef(false);
  useEffect(() => {
    if (!isOpened.current) {
      isOpened.current = true;
      openCreate();
    }
  }, [openCreate]);

  return (
    <RecordDialog
      open
      title={`Record a payment of ${loan.title}`}
      banner={screen.banner}
      isSubmitting={screen.isSubmitting}
      submitLabel="record payment"
      onClose={onClose}
      onSubmit={() => {
        void screen.submit();
      }}
    >
      <RecordForm screen={screen} preview={previewOf(loan.title, dueDate, screen.values)} />
    </RecordDialog>
  );
};

const previewOf = (title: string, dueDate: string | undefined, values: FormValues): DialogPreviewProps => {
  const paid = String(values.date ?? "");
  const amount = validateMoneyInput(String(values.amount ?? ""), { allowZero: true }).paise ?? 0;

  return {
    icon: <CurrencyRupeeIcon size="1.25rem" aria-hidden={true} />,
    title,
    subtitle: dueDate ? `Due ${formatDateOnly(dueDate)}` : "Loan payment",
    amount: formatPaise(amount),
    facts: isDateOnly(paid) ? [{ label: "Paid on", value: formatDateOnly(paid) }] : [],
  };
};

export default LoanPaymentDialog;
