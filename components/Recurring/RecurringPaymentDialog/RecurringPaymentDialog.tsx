"use client";

import { useEffect, useMemo, useRef } from "react";
import CurrencyRupeeIcon from "uireload/icons/CurrencyRupee";
import type { DialogPreviewProps } from "@/components/Common/AppDialog/DialogPreview";
import RecordDialog from "@/components/Records/RecordDialog/RecordDialog";
import RecordForm from "@/components/Records/RecordForm/RecordForm";
import { recurringPaymentBody } from "@/components/Recurring/RecurringPaymentDialog/recurringPaymentBody";
import { formatDateOnly, isDateOnly, todayAsDateOnly } from "@/helpers/dates";
import { formatPaise, validateMoneyInput } from "@/helpers/money";
import { usePaymentFields } from "@/hooks/Finance/usePaymentFields";
import { useRecordsScreen } from "@/hooks/Finance/useRecordsScreen";
import { createRecurringPayment, removeRecurringPayment } from "@/services/finance/recurring";
import type { RecurringItem, RecurringPayment } from "@/types/FinanceTypes";
import type { FormValues } from "@/types/RecordFormTypes";

type Props = {
  /** The recurring item being paid. */
  item: RecurringItem;
  /** The cycle being paid, `YYYY-MM-DD`. */
  dueDate: string;
  /** Integer paise the cycle is expected to cost, or `null` when it changes each time. */
  expectedAmount: number | null;
  onClose: () => void;
  /** Called with the payment once it is recorded, so the page can offer to undo it. */
  onPaid: (payment: RecurringPayment) => void;
};

/** The fields of the expense form that a payment of a recurring item is recorded with. */
const PAYMENT_FIELDS = ["amount", "date", "paymentMode", "upiApp", "cardId", "bankId", "notes"];

/**
 * Marks one cycle of a recurring item paid. It is the expense form, without the title (the item's
 * own), the tag and essential mark (also the item's), the loan and the recurrence, and it asks for the date the money left the account.
 */
const RecurringPaymentDialog = ({ item, dueDate, expectedAmount, onClose, onPaid }: Props) => {
  const { fields, upiCardIds } = usePaymentFields(PAYMENT_FIELDS);
  // Memoised, so that `openCreate` keeps its identity and the form is opened once.
  const createDefaults = useMemo<FormValues>(
    () => ({
      date: todayAsDateOnly(),
      amount: expectedAmount === null ? "" : String(expectedAmount / 100),
    }),
    [expectedAmount],
  );

  const screen = useRecordsScreen<RecurringPayment>({
    fields,
    createDefaults,
    recordToValues: () => ({}),
    getId: (payment) => payment.id,
    create: async (request, payload) => {
      const payment = await createRecurringPayment(
        request,
        item.id,
        recurringPaymentBody(payload, { dueDate, upiCardIds }),
      );
      onPaid(payment);

      return payment;
    },
    update: (request, id, payload) =>
      createRecurringPayment(request, id, recurringPaymentBody(payload, { dueDate, upiCardIds })),
    remove: (request, id) => removeRecurringPayment(request, item.id, id),
    onMutated: () => undefined,
  });
  const { openCreate } = screen;

  // Opened once, when the dialog appears. The lists load after it, and must not clear what is typed.
  const isOpened = useRef(false);
  useEffect(() => {
    if (!isOpened.current) {
      isOpened.current = true;
      openCreate();
    }
  }, [openCreate]);

  const preview = previewOf(item.title, dueDate, screen.values);

  return (
    <RecordDialog
      open
      title={`Mark ${item.title} as paid`}
      banner={screen.banner}
      isSubmitting={screen.isSubmitting}
      submitLabel="mark as paid"
      onClose={onClose}
      onSubmit={() => {
        void screen.submit();
      }}
    >
      <RecordForm screen={screen} preview={preview} />
    </RecordDialog>
  );
};

/** What the head of the dialog shows, as the form is filled in. */
const previewOf = (title: string, dueDate: string, values: FormValues): DialogPreviewProps => {
  const paid = String(values.date ?? "");
  const amount = validateMoneyInput(String(values.amount ?? ""), { allowZero: true }).paise ?? 0;

  return {
    icon: <CurrencyRupeeIcon size="1.25rem" aria-hidden={true} />,
    title,
    subtitle: `Due ${formatDateOnly(dueDate)}`,
    amount: formatPaise(amount),
    facts: isDateOnly(paid) ? [{ label: "Paid on", value: formatDateOnly(paid) }] : [],
  };
};

export default RecurringPaymentDialog;
