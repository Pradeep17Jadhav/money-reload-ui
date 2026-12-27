import type { ReactNode } from "react";
import { formatDateOnly, formatMonthOnly, todayAsDateOnly } from "@/helpers/dates";
import { DUE_COLORS } from "@/constants/dues";
import type { ReminderColor } from "@/types/contracts/enums.generated";
import type { PhoneRecord } from "@/components/Records/RecordPhoneList/RecordPhoneList";
import { isBankMode, paymentLabel } from "@/helpers/paymentAccounts";
import { statementMonthOf } from "@/components/Cards/cardBillDates";
import { formatPaise } from "@/helpers/money";
import { Badge, CellStack } from "@/components/Records/RecordTable/RecordTable";
import type { TableColumn } from "@/components/Records/RecordTable/RecordTable";
import {
  EXPENSE_CATEGORY_OPTIONS,
  EXPENSE_SORTS,
  INSTALLMENT_TYPE_OPTIONS,
  labelForEnumValue,
  PAYMENT_FORM_OPTIONS,
  PAYMENT_MODE_OPTIONS,
  RECURRENCE_OPTIONS,
  UPI_APP_OPTIONS,
  sortOptions,
} from "@/constants/records";
import type { MultiFilter } from "@/components/Records/RecordToolbar/RecordToolbar";
import type { SummaryTile } from "@/components/Records/SummaryTiles/SummaryTiles";
import type { FieldConfig, FormValues } from "@/types/RecordFormTypes";
import type { Card, Expense } from "@/types/FinanceTypes";
import type { ResolvedExpense } from "@/components/Expenses/useLinkedExpenseFigures";
import { isLinkedExpense } from "@/components/Expenses/useLinkedExpenseFigures";
import { CATEGORY_ICONS, CategoryTag, SourcedTitle } from "@/components/Expenses/ExpenseSource/ExpenseSource";
import type { ExpenseSource } from "@/components/Expenses/ExpenseSource/ExpenseSource";
import { InstallmentStatus } from "@/types/FinanceTypes";

export const CARD_PAYMENT_MODES = ["card"] as const;

/** A category's icon in the category dropdown, beside its name. */
const categoryIcon = (value: string) => {
  const Icon = CATEGORY_ICONS[value];

  return Icon ? <Icon size="1rem" aria-hidden={true} /> : null;
};

export const buildExpenseFields = (
  bankAccountOptions: { value: string; label: string }[] = [],
  cardOptions: { value: string; label: string }[] = [],
  optionIcon?: (value: string) => ReactNode,
  cards: Card[] = []
): FieldConfig[] => {
  const cardOf = (values: FormValues) => cards.find((card) => card.id === values.cardId);
  // A UPI payment can be made from a bank account or on a credit card the user enabled for UPI.
  const upiCardOptions = cards
    .filter((card) => card.cardType === "credit" && card.upiEnabled)
    .map((card) => ({ value: card.id, label: `${card.title} •••• ${card.last4} (credit card)` }));
  const upiAccountOptions = [...bankAccountOptions, ...upiCardOptions];

  return [
  { kind: "text", name: "title", label: "title", required: true, minLength: 1, maxLength: 150 },
  { kind: "money", name: "amount", label: "amount", required: true },
  { kind: "date", name: "date", label: "date", required: true },
  {
    kind: "select",
    name: "category",
    label: "category",
    required: true,
    options: EXPENSE_CATEGORY_OPTIONS,
    optionIcon: categoryIcon,
  },
  {
    kind: "select",
    name: "installmentType",
    label: "loan type",
    required: true,
    options: INSTALLMENT_TYPE_OPTIONS,
    visibleWhen: { name: "category", equals: "installment" },
  },
  { kind: "select", name: "paymentMode", label: "payment mode", required: true, options: PAYMENT_FORM_OPTIONS },
  {
    kind: "select",
    name: "upiApp",
    label: "UPI app",
    clearable: true,
    options: UPI_APP_OPTIONS,
    visibleWhen: { name: "paymentMode", equals: "upi" },
  },
  {
    kind: "select",
    name: "cardId",
    label: "card",
    required: true,
    options: cardOptions,
    visibleWhen: { name: "paymentMode", equals: [...CARD_PAYMENT_MODES] },
    hint: (values) => {
      const card = cardOf(values);
      const date = String(values.date ?? "");

      return card?.cardType === "credit" && card.billGenerationDay && date
        ? `Goes on the ${formatMonthOnly(statementMonthOf(date, card.billGenerationDay))} bill.`
        : undefined;
    },
  },
  {
    kind: "select",
    name: "bankId",
    label: "bank account",
    clearable: true,
    options: bankAccountOptions,
    optionsFor: (values) => (values.paymentMode === "upi" ? upiAccountOptions : bankAccountOptions),
    ...(optionIcon ? { optionIcon } : {}),
    // Only money that leaves an account names one: a bank mode, or a debit card.
    isVisible: (values) =>
      isBankMode(String(values.paymentMode)) ||
      (values.paymentMode === "card" && cardOf(values)?.cardType === "debit"),
  },
  { kind: "switch", name: "isEssential", label: "Essential", rowGroup: "flags" },
  { kind: "switch", name: "isRecurring", label: "Recurring", rowGroup: "flags" },
  {
    kind: "select",
    name: "recurrenceFrequency",
    label: "recurrence frequency",
    required: true,
    options: RECURRENCE_OPTIONS,
    visibleWhen: { name: "isRecurring", equals: true },
  },
  { kind: "text", name: "notes", isExtra: true, label: "notes", maxLength: 2000, multiline: true },
  ];
};

export const EXPENSE_FIELDS: FieldConfig[] = buildExpenseFields();

/**
 * The table's columns, given a way to read an expense's figures.
 *
 * Takes the resolver rather than reading the record directly, because an expense linked to a
 * loan stores no amount of its own — it is read from that loan's amortisation at the expense's
 * own month. Handing every column the same resolver is what keeps a linked expense and a
 * hand-recorded one drawn identically.
 *
 * A figure that cannot be read shows as a dash, which is honest: there is nothing to show, and
 * a zero would read as a free expense rather than one missing its source.
 */
export const expenseColumns = (
  figuresFor: (expense: Expense) => ResolvedExpense,
  sourceOf: (expense: Expense) => ExpenseSource = () => ({ kind: "none" })
): TableColumn<Expense>[] => [
  {
    key: "title",
    header: "Expense",
    render: (expense) => {
      const { lender } = figuresFor(expense);

      return (
        <SourcedTitle source={sourceOf(expense)}>
          <CellStack
            primary={expense.title}
            secondary={
              lender ??
              (expense.isRecurring && expense.recurrenceFrequency
                ? expense.recurrenceFrequency
                : undefined)
            }
          />
        </SourcedTitle>
      );
    },
  },
  {
    key: "category",
    phone: "plain",
    header: "Category",
    render: (expense) => {
      const { category } = figuresFor(expense);

      return category === null ? (
        "-"
      ) : (
        <CategoryTag category={category} label={labelForEnumValue(category)} />
      );
    },
  },
  { key: "date", phone: "plain", header: "Date", render: (expense) => formatDateOnly(expense.date) },
  {
    key: "amount",
    phone: "lead",
    header: "Amount",
    numeric: true,
    render: (expense) => {
      const { amount } = figuresFor(expense);

      if (amount === null) {
        return "-";
      }

      // A not-required instalment stays in the list, struck through, and counts nowhere.
      return expense.installmentStatus === InstallmentStatus.NOT_REQUIRED ? (
        <s>{formatPaise(amount)}</s>
      ) : (
        formatPaise(amount)
      );
    },
  },
  {
    key: "installmentStatus",
    phone: "plain",
    header: "Status",
    render: (expense) => {
      if (!isLinkedExpense(expense)) {
        return "-";
      }

      switch (expense.installmentStatus) {
        case InstallmentStatus.COMPLETED:
          return <Badge tone="success">Completed</Badge>;
        case InstallmentStatus.NOT_REQUIRED:
          return <Badge>Not required</Badge>;
        default:
          return <Badge tone="warning">Due</Badge>;
      }
    },
  },
  {
    key: "essential",
    phone: "hidden",
    header: "Essential",
    render: (expense) => (expense.isEssential ? <Badge tone="success">essential</Badge> : <Badge>optional</Badge>),
  },
  { key: "paymentMode", phone: "hidden", header: "Mode", render: (expense) => paymentLabel(expense.paymentMode, expense.upiApp) },
];

const CATEGORY_COLORS: Record<string, ReminderColor> = {
  food: "orange",
  transport: "gray",
  housing: "purple",
  utilities: "amber",
  healthcare: "red",
  education: "blue",
  shopping: "pink",
  entertainment: "indigo",
  travel: "blue",
  insurance: "green",
  investment: "indigo",
  loan_repayment: "orange",
  credit_card_bill: "amber",
  installment: "teal",
  gift: "pink",
  donation: "red",
  fees: "gray",
  taxes: "gray",
};

/** An expense as a row on a phone. What it was for gives the picture and the colour. */
export const expensePhoneRecord =
  (
    figuresFor: (expense: Expense) => ResolvedExpense,
    sourceOf: (expense: Expense) => ExpenseSource = () => ({ kind: "none" }),
  ) =>
  (expense: Expense): Omit<PhoneRecord, "details"> => {
    const { amount, category, lender } = figuresFor(expense);
    const Icon = CATEGORY_ICONS[category ?? "other"] ?? CATEGORY_ICONS.other;
    const isNotRequired = expense.installmentStatus === InstallmentStatus.NOT_REQUIRED;
    const isUnpaid =
      isLinkedExpense(expense) &&
      !isNotRequired &&
      expense.installmentStatus !== InstallmentStatus.COMPLETED;
    const source = sourceOf(expense);
    const date = expense.date.slice(0, 10);
    const categoryLabel = category === null ? "Expense" : labelForEnumValue(category);

    return {
      icon: <Icon size="1.25rem" aria-hidden={true} />,
      color: DUE_COLORS[CATEGORY_COLORS[category ?? ""] ?? "teal"].value,
      title: expense.title,
      subtitle: lender ?? (source.kind === "none" ? categoryLabel : source.tooltip),
      // A not-required instalment stays in the list, struck through, and counts nowhere.
      amount:
        amount === null ? null : isNotRequired ? <s>{formatPaise(amount)}</s> : formatPaise(amount),
      status: isUnpaid
        ? "Due"
        : isNotRequired
          ? "Not required"
          : paymentLabel(expense.paymentMode, expense.upiApp),
      what: [categoryLabel, expense.isRecurring && expense.recurrenceFrequency]
        .filter(Boolean)
        .join(" · "),
      date,
      tone: isUnpaid && date < todayAsDateOnly() ? "late" : isNotRequired ? "faded" : undefined,
    };
  };

/**
 * The columns used before anything has been resolved — a page of ordinary expenses draws in
 * full with no request at all, because each row answers from itself.
 */
const storedFigures = (expense: Expense): ResolvedExpense => ({
  amount: expense.amount,
  category: expense.category,
  installmentType: expense.installmentType,
  lender: null,
  isImported: expense.loanId !== null,
});

export const EXPENSE_COLUMNS: TableColumn<Expense>[] = expenseColumns(storedFigures);

export const EXPENSE_FILTERS: MultiFilter[] = [
  { key: "category", label: "Category", options: EXPENSE_CATEGORY_OPTIONS },
  { key: "paymentMode", label: "Payment mode", options: PAYMENT_MODE_OPTIONS },
];

export const EXPENSE_SORT_OPTIONS = sortOptions(EXPENSE_SORTS);

export type ExpenseTotals = {
  totalExpense: number;
  essentialTotal: number;
  nonEssentialTotal: number;
  recordCount: number;
  /** Linked expenses, whose amounts come from a loan rather than the record. */
  linkedExpenses: number;
  /** Credit card bill payments, left out of every total above (the purchases already count). */
  cardBillCount: number;
  cardBillTotal: number;
  /** Card bill amounts no card expense accounts for. Part of `totalExpense`. */
  unregisteredTotal: number;
  /** Of those, how many could not be read at all. */
  unresolved: number;
  isLoading: boolean;
  error: string | null;
};

/**
 * The tiles above the expenses table.
 *
 * Summed in the browser rather than read from the API's aggregate: a linked expense stores no
 * amount, so a server total would omit every one of them. Each is resolved against its loan
 * first, which is what puts them back in — the same reason the loans tiles moved client-side.
 */
export const expenseSummaryTiles = (totals: ExpenseTotals): SummaryTile[] => {
  if (totals.isLoading) {
    return [];
  }

  const tiles: SummaryTile[] = [
    {
      label: "Total expenses",
      value: formatPaise(totals.totalExpense),
      phoneCaption: `${totals.recordCount} records`,
    },
    { label: "Essential", value: formatPaise(totals.essentialTotal), hideOnPhone: true },
    { label: "Non-essential", value: formatPaise(totals.nonEssentialTotal), hideOnPhone: true },
    {
      label: "Records",
      hideOnPhone: true,
      value: String(totals.recordCount),
      subValue:
        totals.recordCount === 0
          ? undefined
          : `average ${formatPaise(
              Math.floor((totals.totalExpense - totals.unregisteredTotal) / totals.recordCount)
            )}`,
    },
  ];

  // Said only when there is something to say: a tile reading "0 from loans" on a screen with
  // none is noise, and a total that quietly omits them is misleading.
  if (totals.linkedExpenses > 0) {
    tiles.push({
      label: "From loans",
      hideOnPhone: true,
      value: String(totals.linkedExpenses),
      subValue:
        totals.unresolved > 0
          ? `${totals.unresolved} could not be read`
          : "instalments from linked loans",
    });
  }

  if (totals.unregisteredTotal > 0) {
    tiles.push({
      label: "Unregistered card spend",
      hideOnPhone: true,
      value: formatPaise(totals.unregisteredTotal),
      subValue: "on card bills, included in totals",
    });
  }

  if (totals.cardBillCount > 0) {
    tiles.push({
      label: "Card bills paid",
      value: formatPaise(totals.cardBillTotal),
      subValue: "not counted again in totals",
    });
  }

  return tiles;
};