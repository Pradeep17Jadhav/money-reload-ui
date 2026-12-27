import dayjs from "dayjs";
import { installmentPayloadsForMonth } from "@/components/Expenses/installmentPayloads";
import { projectLoanCalculationMonth } from "@/components/Loans/helpers/loanProjection";
import { getCalculationsByIds } from "@/services/loan/calculations";
import {
  addFundPurchase,
  getFundHolding,
  updateFundHolding,
} from "@/services/finance/mutualFunds";
import { createRecurringPayment, removeRecurringPayment } from "@/services/finance/recurring";
import { deleteExpense, listCardBills, updateExpense } from "@/services/finance/records";
import type { AuthedRequest } from "@/services/finance/records";
import type {
  AlertDelivery,
  DueEntry,
  DueMarkPayload,
  DueSettings,
  DueSettingsPatch,
  Reminder,
  ReminderPayload,
} from "@/types/DueTypes";
import type { Card, CardBill, Expense, Loan } from "@/types/FinanceTypes";

export type DuesQuery = { from: string; to: string; today: string };

/** Takes a change back. */
export type Undo = () => Promise<unknown>;

/**
 * Every entry in the window, with the amounts of imported loans filled in. Those live in the
 * saved calculation and are worked out here, as on the loans and expenses pages.
 */
export const listDues = async (
  request: AuthedRequest,
  query: DuesQuery,
): Promise<DueEntry[]> => {
  const search = new URLSearchParams(query);
  const { items } = await request<{ items: DueEntry[] }>(`/dues?${search.toString()}`);
  const calculations = await getCalculationsByIds(
    request,
    items.map((entry) => entry.loanCalculationId ?? ""),
  );

  return items.flatMap((entry) => {
    if (entry.loanCalculationId === null) return [entry];

    const calculation = calculations[entry.loanCalculationId];
    const month = calculation
      ? projectLoanCalculationMonth(calculation, dayjs(`${entry.occurrence}-01`))
      : null;

    // A month the schedule does not have has no instalment, unless one was recorded.
    if (!month?.emi) return entry.recordId === null ? [] : [entry];

    return [
      {
        ...entry,
        amount: month.emi,
        paidAmount: entry.status === "done" ? (entry.paidAmount ?? month.emi) : null,
      },
    ];
  });
};

const setMark = (request: AuthedRequest, payload: DueMarkPayload) =>
  request<unknown>("/dues/marks", { method: "POST", body: payload });

const clearMark = (request: AuthedRequest, entry: DueEntry) => {
  const search = new URLSearchParams({
    source: entry.source,
    sourceId: entry.sourceId,
    occurrence: entry.occurrence,
  });

  return request<void>(`/dues/marks?${search.toString()}`, { method: "DELETE" });
};

const markEntry = async (
  request: AuthedRequest,
  entry: DueEntry,
  status: DueMarkPayload["status"],
  details: Pick<DueMarkPayload, "amount" | "doneOn"> = {},
): Promise<Undo> => {
  await setMark(request, {
    source: entry.source,
    sourceId: entry.sourceId,
    occurrence: entry.occurrence,
    status,
    ...details,
  });

  return () => clearMark(request, entry);
};

const addExpense = async (
  request: AuthedRequest,
  body: Record<string, unknown>,
): Promise<Undo> => {
  const { expense } = await request<{ expense: Expense }>("/expenses", { method: "POST", body });

  return () => deleteExpense(request, expense.id);
};

/** Writes the status of a loan's instalment, recording the instalment first if there is none. */
const setInstalment = async (
  request: AuthedRequest,
  entry: DueEntry,
  installmentStatus: "completed" | "not_required",
): Promise<Undo> => {
  const recordId = entry.recordId;

  if (recordId !== null) {
    await updateExpense(request, recordId, { installmentStatus });

    return () => updateExpense(request, recordId, { installmentStatus: null });
  }

  const { loan } = await request<{ loan: Loan }>(`/loans/${entry.sourceId}`);
  const calculations = await getCalculationsByIds(request, [entry.loanCalculationId ?? ""]);
  const [instalment] = installmentPayloadsForMonth([loan], calculations, entry.occurrence);

  if (!instalment) {
    throw new Error("This loan has no instalment for that month.");
  }

  return addExpense(request, { ...instalment.payload, installmentStatus });
};

/** Records the next payment of a recurring expense, as a copy of the last one. */
const repeatExpense = async (
  request: AuthedRequest,
  entry: DueEntry,
  today: string,
): Promise<Undo> => {
  const date = entry.date <= today ? entry.date : today;

  // It is already entered for a day to come, so paying it now moves it to today.
  if (entry.recordId !== null) {
    const recordId = entry.recordId;
    await updateExpense(request, recordId, { date });

    return () => updateExpense(request, recordId, { date: entry.date });
  }

  const { expense: last } = await request<{ expense: Expense }>(`/expenses/${entry.sourceId}`);

  return addExpense(request, {
    title: last.title,
    amount: last.amount,
    date,
    category: last.category,
    paymentMode: last.paymentMode,
    destination: last.destination,
    isEssential: last.isEssential,
    isRecurring: true,
    recurrenceFrequency: last.recurrenceFrequency,
    ...(last.bankId ? { bankId: last.bankId } : {}),
    ...(last.cardId ? { cardId: last.cardId } : {}),
    ...(last.upiApp ? { upiApp: last.upiApp } : {}),
    ...(last.merchant ? { merchant: last.merchant } : {}),
    ...(last.reason ? { reason: last.reason } : {}),
    ...(last.reference ? { reference: last.reference } : {}),
    ...(last.notes ? { notes: last.notes } : {}),
  });
};

/** Records a SIP instalment as a purchase of the fund, at the NAV of its day. */
const buySipUnits = async (request: AuthedRequest, entry: DueEntry): Promise<Undo> => {
  if (entry.amount === null) throw new Error("This SIP has no amount.");
  const { holding } = await getFundHolding(request, entry.sourceId);
  const known = new Set(holding.purchases.map(({ id }) => id));
  const { holding: updated } = await addFundPurchase(request, {
    schemeCode: holding.schemeCode,
    purchases: [{ date: entry.date, amount: entry.amount, isSip: true }],
  });
  const added = updated.purchases.find(({ id, date }) => !known.has(id) && date === entry.date);

  return async () => {
    // Read again, so a purchase added in the meantime is kept.
    const { holding: current } = await getFundHolding(request, entry.sourceId);

    return updateFundHolding(request, entry.sourceId, {
      purchases: current.purchases
        .filter(({ id }) => id !== added?.id)
        .map(({ id, date, amount, units, nav, isSip }) => ({
          id,
          date,
          amount,
          units,
          nav,
          isSip,
        })),
    });
  };
};

/**
 * Marks an entry paid or done, in the record that owns that fact: a payment of the recurring
 * item, the instalment of the loan, units of a fund, a new expense, or a mark where there is no such record.
 * A card with a recorded bill is paid in the bill dialog instead.
 */
export const completeDue = async (
  request: AuthedRequest,
  entry: DueEntry,
  { today, amount, paidOn = today }: { today: string; amount?: number; paidOn?: string },
): Promise<Undo> => {
  switch (entry.source) {
    case "recurring": {
      const paid = amount ?? entry.amount;
      if (paid === null) throw new Error("Enter the amount you paid.");
      const payment = await createRecurringPayment(request, entry.sourceId, {
        dueDate: entry.date,
        amount: paid,
        paymentDate: paidOn,
      });

      return () => removeRecurringPayment(request, entry.sourceId, payment.id);
    }
    case "loan_emi":
      return setInstalment(request, entry, "completed");
    case "fund_sip":
      return buySipUnits(request, entry);
    case "expense":
      return repeatExpense(request, entry, today);
    default:
      return markEntry(request, entry, "done", {
        amount: entry.kind === "bill" ? (amount ?? entry.amount) : null,
        doneOn: paidOn,
      });
  }
};

/** Says that nothing has to be paid or done this time. */
export const skipDue = (request: AuthedRequest, entry: DueEntry): Promise<Undo> =>
  entry.source === "loan_emi"
    ? setInstalment(request, entry, "not_required")
    : markEntry(request, entry, "skipped");

/** Whether `reopenDue` can take back what settled this entry. */
export const canReopen = (entry: DueEntry): boolean =>
  entry.settledBy === "mark" ||
  (entry.settledBy === "record" &&
    entry.recordId !== null &&
    (entry.source === "recurring" || entry.source === "loan_emi"));

export const reopenDue = async (request: AuthedRequest, entry: DueEntry): Promise<void> => {
  if (entry.settledBy === "mark") {
    await clearMark(request, entry);
  } else if (entry.recordId !== null && entry.source === "recurring") {
    await removeRecurringPayment(request, entry.sourceId, entry.recordId);
  } else if (entry.recordId !== null && entry.source === "loan_emi") {
    await updateExpense(request, entry.recordId, { installmentStatus: null });
  }
};

/** The card of an entry and its bill for that month, for the bill dialog. */
export const getCardAndBill = async (
  request: AuthedRequest,
  entry: DueEntry,
): Promise<{ card: Card; bill: CardBill | null }> => {
  const [{ card }, bills] = await Promise.all([
    request<{ card: Card }>(`/cards/${entry.sourceId}`),
    entry.recordId === null
      ? null
      : listCardBills(request, entry.sourceId, { limit: 100 }),
  ]);

  return { card, bill: bills?.items.find((bill) => bill.id === entry.recordId) ?? null };
};

type DueItem = Pick<DueEntry, "source" | "sourceId">;

export const getDueSettings = async (
  request: AuthedRequest,
  { source, sourceId }: DueItem,
): Promise<DueSettings> => {
  const search = new URLSearchParams({ source, sourceId });

  return (await request<{ settings: DueSettings }>(`/dues/settings?${search.toString()}`)).settings;
};

/**
 * Changes the alerts, colour or category of an item, on all of its dates. The browser's time zone
 * is used for alerts when the user never chose one.
 */
export const saveDueSettings = async (
  request: AuthedRequest,
  { source, sourceId }: DueItem,
  patch: DueSettingsPatch,
): Promise<AlertDelivery> => {
  const { delivery } = await request<{ delivery: AlertDelivery }>("/dues/settings", {
    method: "PATCH",
    body: {
      source,
      sourceId,
      ...patch,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
  });

  return delivery;
};

export const getReminder = async (request: AuthedRequest, id: string) =>
  (await request<{ reminder: Reminder }>(`/reminders/${id}`)).reminder;

export const createReminder = async (request: AuthedRequest, payload: ReminderPayload) =>
  (await request<{ reminder: Reminder }>("/reminders", { method: "POST", body: payload }))
    .reminder;

export const updateReminder = async (
  request: AuthedRequest,
  id: string,
  payload: ReminderPayload,
) =>
  (await request<{ reminder: Reminder }>(`/reminders/${id}`, { method: "PATCH", body: payload }))
    .reminder;

export const removeReminder = (request: AuthedRequest, id: string) =>
  request<void>(`/reminders/${id}`, { method: "DELETE" });
