import type {
  CreateRecurringPaymentPayload,
  ExpenseCategory,
  PaymentSource,
  UpiApp,
} from "@/types/FinanceTypes";

/**
 * The body of one payment of a recurring item, from the payload the expense form builds for it.
 *
 * The form picks a UPI payment made on a credit card from the bank list, so such a choice is sent as
 * that card; the API keeps the two apart. Optional blanks are left out of the body.
 */
export const recurringPaymentBody = (
  values: Record<string, unknown>,
  { dueDate, upiCardIds }: { dueDate: string; upiCardIds: ReadonlySet<string> },
): CreateRecurringPaymentPayload => {
  const { date, paymentMode, upiApp, category, isEssential, notes } = values;
  // The record form has already turned the typed rupees into paise (`buildPayload`).
  const amount = typeof values.amount === "number" ? values.amount : null;
  const bankId = typeof values.bankId === "string" && values.bankId ? values.bankId : null;
  const cardId = typeof values.cardId === "string" && values.cardId ? values.cardId : null;
  const onCard = bankId !== null && upiCardIds.has(bankId);

  return {
    dueDate,
    paymentDate: String(date),
    ...(amount === null ? {} : { amount }),
    paymentSource: paymentMode as PaymentSource,
    category: category as ExpenseCategory,
    isEssential: isEssential === true,
    ...(upiApp ? { upiApp: upiApp as UpiApp } : {}),
    ...(onCard ? { cardId: bankId } : bankId ? { bankId } : {}),
    ...(!onCard && cardId ? { cardId } : {}),
    ...(notes ? { notes: String(notes) } : {}),
  };
};
