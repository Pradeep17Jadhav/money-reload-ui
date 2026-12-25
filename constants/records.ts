import type { Tone } from "uireload";

import { humaniseEnumValue } from "@/helpers/dates";
import {
  AccountType,
  AmountMode,
  CardStatus,
  CardType,
  CounterpartyKind,
  Destination,
  ExpenseCategory,
  GoalCategory,
  GoalPriority,
  GoalStatus,
  IncomeCategory,
  InstallmentType,
  InterestType,
  LoanStatus,
  LoanType,
  MerchantType,
  PaymentSource,
  RecurrenceFrequency,
  Relationship,
  ReminderOffset,
  UpiApp,
} from "@/types/FinanceTypes";

/**
 * Display labels and select options for the contract's enums. Every value here
 * exists in `types/FinanceTypes.ts`; nothing is invented.
 */

export type SelectOption = { value: string; label: string };

/**
 * Acronyms and abbreviations the generic humaniser would mangle. `upi` would
 * otherwise render as "Upi", and `dd` as "Dd".
 */
const LABEL_OVERRIDES: Record<string, string> = {
  upi: "UPI",
  neft: "NEFT",
  imps: "IMPS",
  dd: "Demand draft",
  nach: "NACH",
  gpay: "Google Pay",
  phonepe: "PhonePe",
  paytm: "Paytm",
  cred: "CRED",
  bank_app: "Bank app",
  bhim: "BHIM",
  amazon_pay: "Amazon Pay",
  whatsapp: "WhatsApp",
};

const labelFor = (value: string): string =>
  LABEL_OVERRIDES[value] ?? humaniseEnumValue(value);

/** Display label for any contract enum value, overrides included. */
export const labelForEnumValue = labelFor;

const optionsFrom = (values: readonly string[]): SelectOption[] =>
  values.map((value) => ({ value, label: labelFor(value) }));

export const LOAN_TYPE_OPTIONS = optionsFrom(Object.values(LoanType));
export const INTEREST_TYPE_OPTIONS = optionsFrom(Object.values(InterestType));
export const LOAN_STATUS_OPTIONS = optionsFrom(Object.values(LoanStatus));
export const INCOME_CATEGORY_OPTIONS = optionsFrom(Object.values(IncomeCategory));
export const EXPENSE_CATEGORY_OPTIONS = optionsFrom(Object.values(ExpenseCategory));
export const INSTALLMENT_TYPE_OPTIONS = optionsFrom(Object.values(InstallmentType));
/** Every payment source, from one enum, so no screen can grow its own list. */
export const PAYMENT_SOURCE_OPTIONS = optionsFrom(Object.values(PaymentSource));
export const PAYMENT_MODE_OPTIONS = PAYMENT_SOURCE_OPTIONS;
/** Older modes that each name a UPI app. Forms show them as UPI with the app picked. */
export const LEGACY_UPI_APP_MODES: readonly string[] = ["gpay", "phonepe", "paytm", "cred", "bank_app"];
/** What a payment form offers: one UPI choice, with its app asked for separately. */
export const PAYMENT_FORM_OPTIONS = PAYMENT_SOURCE_OPTIONS.filter(
  (option) => !LEGACY_UPI_APP_MODES.includes(option.value)
);
export const CARD_PAYMENT_SOURCE_OPTIONS = PAYMENT_FORM_OPTIONS;
export const UPI_APP_OPTIONS = optionsFrom(Object.values(UpiApp));
export const DESTINATION_OPTIONS = optionsFrom(Object.values(Destination));
export const RECURRENCE_OPTIONS = optionsFrom(Object.values(RecurrenceFrequency));
export const GOAL_CATEGORY_OPTIONS = optionsFrom(Object.values(GoalCategory));
export const GOAL_PRIORITY_OPTIONS = optionsFrom(Object.values(GoalPriority));
export const GOAL_STATUS_OPTIONS = optionsFrom(Object.values(GoalStatus));
export const CARD_TYPE_OPTIONS = optionsFrom(Object.values(CardType));
export const ACCOUNT_TYPE_OPTIONS = optionsFrom(Object.values(AccountType));
export const MERCHANT_TYPE_OPTIONS = optionsFrom(Object.values(MerchantType));
export const RELATIONSHIP_OPTIONS = optionsFrom(Object.values(Relationship));
export const REMINDER_OFFSET_OPTIONS = optionsFrom(Object.values(ReminderOffset));
export const COUNTERPARTY_KIND_OPTIONS = optionsFrom(Object.values(CounterpartyKind));
export const AMOUNT_MODE_OPTIONS = optionsFrom(Object.values(AmountMode));
export const CARD_STATUS_OPTIONS = optionsFrom(Object.values(CardStatus));

/** Status values that read better with tone than with a plain word. */
export const LOAN_STATUS_TONE = {
  [LoanStatus.ACTIVE]: "success",
  [LoanStatus.CLOSED]: "neutral",
  [LoanStatus.PREPAID]: "warning",
  [LoanStatus.OVERDUE]: "danger",
  [LoanStatus.FORECLOSED]: "neutral",
} satisfies Record<LoanStatus, Tone>;

export const GOAL_STATUS_TONE = {
  [GoalStatus.ACTIVE]: "success",
  [GoalStatus.ACHIEVED]: "success",
  [GoalStatus.PAUSED]: "warning",
  [GoalStatus.CANCELLED]: "neutral",
  [GoalStatus.EXPIRED]: "danger",
} satisfies Record<GoalStatus, Tone>;

export const GOAL_PRIORITY_TONE = {
  [GoalPriority.CRITICAL]: "danger",
  [GoalPriority.HIGH]: "warning",
  [GoalPriority.MEDIUM]: "neutral",
  [GoalPriority.LOW]: "neutral",
} satisfies Record<GoalPriority, Tone>;

export const CARD_STATUS_TONE = {
  [CardStatus.ACTIVE]: "success",
  [CardStatus.BLOCKED]: "danger",
  [CardStatus.EXPIRED]: "warning",
  [CardStatus.CLOSED]: "neutral",
} satisfies Record<CardStatus, Tone>;

export const CARD_TYPE_TONE = {
  [CardType.CREDIT]: "warning",
  [CardType.DEBIT]: "neutral",
} satisfies Record<CardType, Tone>;

/** Sort keys accepted per resource. `progressPercent` is deliberately absent. */
export const LOAN_SORTS = [
  "createdAt",
  "updatedAt",
  // Because it is the first column and the thing a user scans a list of loans for, it is worth
  // offering alphabetically. `EXPENSE_SORTS` already sorts by title for the same reason.
  "title",
  "principal",
  "emiAmount",
  "startDate",
  "endDate",
  "interestRate",
] as const;

export const INCOME_SORTS = ["createdAt", "updatedAt", "date", "amount"] as const;
export const EXPENSE_SORTS = ["createdAt", "updatedAt", "date", "amount", "title"] as const;
export const GOAL_SORTS = [
  "createdAt",
  "updatedAt",
  "targetDate",
  "targetAmount",
  "currentAmount",
  "priority",
] as const;

export const CARD_SORTS = [
  "createdAt",
  "updatedAt",
  "title",
  "bankName",
  "cardType",
  "status",
  "creditLimit",
] as const;

export const sortOptions = (keys: readonly string[]): SelectOption[] =>
  keys.map((key) => ({ value: key, label: labelFor(key) }));

/** `search` is capped at 120 characters by the contract. */
export const SEARCH_MAX_LENGTH = 120;

/** The maximum `limit`; values above it are rejected, not clamped. */
export const MAX_PAGE_LIMIT = 100;