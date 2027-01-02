"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormValues } from "@/types/RecordFormTypes";
import { todayAsDateOnly } from "@/helpers/dates";
import { expensePreview } from "@/components/Records/recordPreviews";
import RecordsPage from "@/components/Records/RecordsPage/RecordsPage";
import LoanExpenseDialog from "@/components/Expenses/LoanExpenseDialog/LoanExpenseDialog";
import { useRecordCollection } from "@/hooks/Finance/useRecordCollection";
import { useRecordsScreen } from "@/hooks/Finance/useRecordsScreen";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import { useLinkedExpenseFigures } from "@/components/Expenses/useLinkedExpenseFigures";
import { useExpenseTotals } from "@/components/Expenses/useExpenseTotals";
import { useAutoLoanInstallments } from "@/components/Expenses/useAutoLoanInstallments";
import {
  createExpense,
  deleteExpense,
  listBanks,
  listCards,
  listExpenses,
  listLoans,
  updateExpense,
} from "@/services/finance/records";
import type { Bank, Card, Expense, Loan, RecurringItem } from "@/types/FinanceTypes";
import { listRecurringItems } from "@/services/finance/recurring";
import { parseTagKey } from "@/constants/tags";
import type { ExpenseSource } from "@/components/Expenses/ExpenseSource/ExpenseSource";
import {
  buildExpenseFields,
  EXPENSE_FILTERS,
  EXPENSE_SORT_OPTIONS,
  expenseColumns,
  expensePhoneRecord,
  expenseSummaryTiles,
  isUnpaidInstallment,
} from "@/components/Expenses/ExpenseConfig";
import { isPendingExpense, usePendingExpenses } from "@/components/Expenses/usePendingExpenses";
import LoanPaymentDialog from "@/components/Loans/LoanPaymentDialog/LoanPaymentDialog";
import RecurringPaymentDialog from "@/components/Recurring/RecurringPaymentDialog/RecurringPaymentDialog";
import { useRouter } from "next/navigation";
import { isPrepaymentExpense, usePrepaymentExpenses } from "@/components/Expenses/usePrepaymentExpenses";
import { asUpiChoice } from "@/helpers/paymentAccounts";
import BankLogo from "@/components/Cards/BankLogo";

/** Newest transaction first, unless another sort is picked. */
const listByDate: typeof listExpenses = (request, query) =>
  listExpenses(request, { ...query, sort: query?.sort ?? "date" });

const ExpensePage = () => {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const baseQuery = useMemo(() => {
    const mm = String(selectedMonth).padStart(2, "0");
    const lastDay = new Date(selectedYear, selectedMonth, 0).getDate();

    return {
      from: `${selectedYear}-${mm}-01`,
      to: `${selectedYear}-${mm}-${String(lastDay).padStart(2, "0")}`,
    };
  }, [selectedMonth, selectedYear]);

  const { items: bankAccounts } = useCachedList<Bank>("banks", (req) => listBanks(req, { limit: 100 }));
  const { items: cards } = useCachedList<Card>("cards", (req) => listCards(req, { limit: 100 }));
  const bankById = useMemo(() => new Map(bankAccounts.map((b) => [b.id, b])), [bankAccounts]);
  const bankOptions = useMemo(
    () => bankAccounts.map((b) => ({ value: b.id, label: `${b.name} •••• ${b.accountLast4}` })),
    [bankAccounts]
  );
  const cardOptions = useMemo(
    () => cards.map((c) => ({ value: c.id, label: `${c.title} •••• ${c.last4} (${c.cardType})` })),
    [cards]
  );
  const { items: loans } = useCachedList<Loan>("loans", (req) => listLoans(req, { limit: 100 }));
  const loanOptions = useMemo(
    () => loans.filter((loan) => loan.isFlexible).map((loan) => ({ value: loan.id, label: loan.title })),
    [loans]
  );
  const fields = useMemo(
    () => buildExpenseFields(bankOptions, cardOptions, (value) => <BankLogo bankName={bankById.get(value)?.name ?? cards.find((card) => card.id === value)?.bankName ?? ""} size={18} />, cards, loanOptions),
    [bankOptions, cardOptions, bankById, cards, loanOptions]
  );

  const collection = useRecordCollection<Expense>({
    list: listByDate,
    remove: deleteExpense,
    baseQuery,
    cacheKey: "expenses",
  });

  // A UPI payment made on a credit card is picked from the same list as the bank accounts, and
  // saved as that card. The form has no field for it, so it is moved here.
  const upiCardIds = useMemo(
    () => new Set(cards.filter((card) => card.cardType === "credit" && card.upiEnabled).map((card) => card.id)),
    [cards]
  );
  const toExpenseBody = (payload: Record<string, unknown>): Record<string, unknown> => {
    const { bankId, ...rest } = payload;
    // A payment taken off its loan gets its tag back, which the form kept while it was hidden.
    if (payload.loanId === null && screenValues.current.tag) {
      const { tagId, subtagId } = parseTagKey(String(screenValues.current.tag));
      Object.assign(rest, { tagId, subtagId });
      Object.assign(payload, { tagId, subtagId });
    }

    return typeof bankId === "string" && upiCardIds.has(bankId) ? { ...rest, cardId: bankId } : payload;
  };

  const screenValues = useRef<FormValues>({});
  const screen = useRecordsScreen<Expense>({
    fields,
    // Local calendar date, not `toISOString`, which shifts the day west of UTC.
    createDefaults: { date: todayAsDateOnly() },
    recordToValues: (expense) => {
      const { mode, upiApp } = asUpiChoice(expense.paymentMode, expense.upiApp);
      // A UPI payment on a card shows that card in the account list.
      const onCard = mode === "upi" && expense.cardId !== null;

      return {
        ...expense,
        paymentMode: mode,
        upiApp,
        ...(onCard ? { bankId: expense.cardId, cardId: "" } : {}),
      };
    },
    // A debit card already says which account it spends from. It can still be changed.
    applyChange: ({ name, value }): Record<string, string> => {
      const card = name === "cardId" ? cards.find((item) => item.id === value) : undefined;

      return card?.cardType === "debit" && card.bankId ? { bankId: card.bankId } : {};
    },
    getId: (expense) => expense.id,
    create: (request, payload) => createExpense(request, toExpenseBody(payload)),
    update: (request, id, payload) => updateExpense(request, id, toExpenseBody(payload)),
    remove: deleteExpense,
    onMutated: collection.refetch,
  });
  useEffect(() => {
    screenValues.current = screen.values;
  }, [screen.values]);

  const pending = usePendingExpenses(baseQuery.from, baseQuery.to, collection.reloadToken);
  const prepayments = usePrepaymentExpenses(baseQuery.from, baseQuery.to, collection.reloadToken);
  const router = useRouter();
  const { items: recurringItems } = useCachedList<RecurringItem>("recurringItems", (req) =>
    listRecurringItems(req)
  );
  // The pending row being paid.
  const [paying, setPaying] = useState<Expense | null>(null);
  const payingEntry = paying && isPendingExpense(paying) ? paying.pending : null;
  const payingItem =
    payingEntry?.source === "recurring"
      ? recurringItems.find((item) => item.id === payingEntry.sourceId)
      : undefined;
  const closePayment = () => setPaying(null);
  const onPaid = () => {
    setPaying(null);
    collection.refetch();
  };

  /** Where an expense's money came from: the cash, the card's issuing bank, or the account. */
  const cardById = useMemo(() => new Map(cards.map((card) => [card.id, card])), [cards]);
  const sourceOf = (expense: Expense): ExpenseSource => {
    if (isPendingExpense(expense)) {
      return { kind: "none" };
    }

    if (expense.paymentMode === "cash") {
      return { kind: "cash", tooltip: "Paid in cash" };
    }

    const card = expense.cardId ? cardById.get(expense.cardId) : undefined;
    if (card) {
      return {
        kind: "card",
        bankName: card.bankName,
        tooltip: `${card.title} · ${card.cardType} card •••• ${card.last4}`,
      };
    }

    const bank = expense.bankId ? bankById.get(expense.bankId) : undefined;
    if (bank) {
      return {
        kind: "bank",
        bankName: bank.name,
        tooltip: `${bank.name} · account •••• ${bank.accountLast4}`,
      };
    }

    return { kind: "none" };
  };

  const { figuresFor } = useLinkedExpenseFigures(
    collection.items,
    collection.reloadToken
  );
  const totals = useExpenseTotals(
    collection.reloadToken,
    baseQuery.from,
    baseQuery.to
  );

  /*
   * A linked expense carries no figures of its own, so the generic edit form would offer amount,
   * category and loan type on a record that owns none of them — and either fail or drop them
   * silently. It opens this dialog instead. There is no create mode: installments are stored
   * automatically for a new month.
   */
  const [loanDialog, setLoanDialog] = useState<{
    isOpen: boolean;
    expense: Expense | null;
  }>({ isOpen: false, expense: null });

  const closeLoanDialog = useCallback(() => {
    setLoanDialog({ isOpen: false, expense: null });
  }, []);

  const onRowEdit = useCallback((expense: Expense) => {
    // A prepayment is a part of the loan's saved calculation, so it is changed there.
    if (isPrepaymentExpense(expense)) {
      router.push(`/loan-emi-calculator?loan=${encodeURIComponent(expense.prepaymentOf)}`);
      return true;
    }

    // A pending row is no record yet, so "editing" it is paying it.
    if (isPendingExpense(expense)) {
      setPaying(expense);
      return true;
    }

    // A payment of a flexible loan stores its own figures, so the generic form is right for it,
    // as for one that is not linked.
    if (typeof expense.loanId !== "string" || expense.loanId.length === 0 || expense.amount !== null) {
      return false;
    }

    setLoanDialog({ isOpen: true, expense });

    return true;
  }, [router]);

  /*
   * A month with no expenses yet is the month a loan instalment belongs to. Seed those rows
   * through the same API a hand-recorded expense uses, so they are ordinary stored records the
   * user can edit or delete afterwards.
   */
  const selectedMonthKey = `${selectedYear}-${String(selectedMonth).padStart(2, "0")}`;

  const loanSeed = useAutoLoanInstallments({
    month: selectedMonthKey,
    isListLoading: collection.isLoading,
    listError: collection.error,
    onSeeded: collection.refetch,
  });

  const { isSeeding, loansWithoutEmiDate } = loanSeed;

  const seedingHint =
    !isSeeding &&
    collection.items.length === 0 &&
    loansWithoutEmiDate > 0
      ? `${loansWithoutEmiDate} active loan${loansWithoutEmiDate === 1 ? "" : "s"} ${loansWithoutEmiDate === 1 ? "has" : "have"} no EMI date set. Open the Loans page and edit ${loansWithoutEmiDate === 1 ? "it" : "them"} to set one, then their instalments will be added here automatically.`
      : null;

  return (
    <>
      <RecordsPage
        title="Expenses"
        subtitle="Everything going out, and whether it was essential."
        addLabel="Add expense"
        submitLabel="add expense"
        editSubmitLabel="save changes"
        emptyMessage="No expenses recorded yet. Add your first one to see what is going out."
        caption="expense"
        deleteMessage="This expense will be removed from your records and from every total. It cannot be undone from here."
        columns={expenseColumns(figuresFor, sourceOf, isPendingExpense)}
        phoneRecord={expensePhoneRecord(figuresFor, sourceOf, isPendingExpense)}
        pendingItems={[...pending, ...prepayments.rows]}
        isHighlighted={(expense) => isPendingExpense(expense) || isUnpaidInstallment(expense)}
        canDelete={(expense) => !isPendingExpense(expense) && !isPrepaymentExpense(expense)}
        phoneSheet
        sortOptions={EXPENSE_SORT_OPTIONS}
        filters={EXPENSE_FILTERS}
        summaryTiles={expenseSummaryTiles(totals)}
        summaryError={totals.error}
        isSummaryLoading={totals.isLoading}
        isSeeding={isSeeding}
        seedingHint={seedingHint}
        collection={collection}
        screen={screen}
        onRowEdit={onRowEdit}
        formPreview={expensePreview}
        monthYearFilter={{
          month: selectedMonth,
          year: selectedYear,
          onMonthChange: setSelectedMonth,
          onYearChange: setSelectedYear,
        }}
      />

      {payingEntry && payingItem && (
        <RecurringPaymentDialog
          item={payingItem}
          dueDate={payingEntry.date}
          expectedAmount={payingEntry.amount}
          onClose={closePayment}
          onPaid={onPaid}
        />
      )}
      {payingEntry?.source === "loan_payment" && (
        <LoanPaymentDialog
          loan={{
            id: payingEntry.sourceId,
            title: loans.find((loan) => loan.id === payingEntry.sourceId)?.title ?? payingEntry.title,
          }}
          dueDate={payingEntry.date}
          onClose={closePayment}
          onPaid={onPaid}
        />
      )}

      {loanDialog.expense && (
        <LoanExpenseDialog
          open={loanDialog.isOpen}
          expense={loanDialog.expense}
          onClose={closeLoanDialog}
          onSaved={collection.refetch}
        />
      )}
    </>
  );
};

export default ExpensePage;