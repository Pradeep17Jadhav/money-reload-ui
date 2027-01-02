import type { ElementType } from "react";
import AlarmOutlinedIcon from "uireload/icons/AlarmOutlined";
import BankOutlinedIcon from "uireload/icons/BankOutlined";
import CreditCardOutlinedIcon from "uireload/icons/CreditCardOutlined";
import EventRepeatOutlinedIcon from "uireload/icons/EventRepeatOutlined";
import PiggyBankOutlinedIcon from "uireload/icons/PiggyBankOutlined";
import ReceiptLongOutlinedIcon from "uireload/icons/ReceiptLongOutlined";
import SubscriptionsOutlinedIcon from "uireload/icons/SubscriptionsOutlined";
import TrendingUpIcon from "uireload/icons/TrendingUp";
import type {
  DueSource,
  ReminderColor,
  ReminderKind,
} from "@/types/contracts/enums.generated";

/**
 * The colour tags, as hex because the colour picker works in hex. They are mid-tones that read on
 * white, on the dark theme and on the ink panel of the phone calendar.
 */
export const DUE_COLORS: Record<ReminderColor, { value: string; label: string }> = {
  red: { value: "#ef4444", label: "Red" },
  orange: { value: "#f97316", label: "Orange" },
  amber: { value: "#f59e0b", label: "Amber" },
  green: { value: "#22a565", label: "Green" },
  teal: { value: "#14b8a6", label: "Teal" },
  blue: { value: "#3b82f6", label: "Blue" },
  indigo: { value: "#6366f1", label: "Indigo" },
  purple: { value: "#a855f7", label: "Purple" },
  pink: { value: "#ec4899", label: "Pink" },
  gray: { value: "#78868c", label: "Gray" },
};

/** The name of a colour as the colour picker gives it. */
export const colorNamed = (value: string | null): ReminderColor | null =>
  (Object.keys(DUE_COLORS) as ReminderColor[]).find(
    (name) => DUE_COLORS[name].value === value?.toLowerCase(),
  ) ?? null;

/** How an entry looks when it has no tag or colour of its own. */
export const DUE_SOURCE_INFO: Record<
  DueSource,
  { label: string; icon: ElementType; color: ReminderColor }
> = {
  card_statement: { label: "Card bill date", icon: ReceiptLongOutlinedIcon, color: "blue" },
  card_due: { label: "Card due date", icon: CreditCardOutlinedIcon, color: "amber" },
  recurring: { label: "Recurring", icon: EventRepeatOutlinedIcon, color: "purple" },
  recurring_statement: { label: "Bill date", icon: ReceiptLongOutlinedIcon, color: "purple" },
  loan_emi: { label: "Loan EMI", icon: BankOutlinedIcon, color: "orange" },
  loan_payment: { label: "Loan payment", icon: BankOutlinedIcon, color: "orange" },
  investment: { label: "Investment", icon: PiggyBankOutlinedIcon, color: "indigo" },
  fund_sip: { label: "SIP", icon: TrendingUpIcon, color: "green" },
  reminder: { label: "Reminder", icon: AlarmOutlinedIcon, color: "gray" },
};

/** The instalments of an investment, which are told apart by its type. */
export const CONTRIBUTION_INFO: Record<
  string,
  { label: string; icon: ElementType; color: ReminderColor }
> = {
  rd: { label: "RD instalment", icon: PiggyBankOutlinedIcon, color: "indigo" },
  sip: DUE_SOURCE_INFO.fund_sip,
  nps: { label: "NPS contribution", icon: PiggyBankOutlinedIcon, color: "indigo" },
};

export const SUBSCRIPTION_ICON: ElementType = SubscriptionsOutlinedIcon;

export const REMINDER_KIND_OPTIONS: { value: ReminderKind; label: string }[] = [
  { value: "bill", label: "Bill" },
  { value: "event", label: "Event" },
  { value: "task", label: "Task" },
];

/** What can be filed under a tag on Tasks: items whose own type says only "loan" or "SIP". */
export const TAGGED_SOURCES: DueSource[] = ["loan_emi", "loan_payment", "investment", "fund_sip"];

export const REPEAT_OPTIONS = [
  { value: "", label: "Does not repeat" },
  { value: "daily", label: "Every day" },
  { value: "weekly", label: "Every week" },
  { value: "biweekly", label: "Every 2 weeks" },
  { value: "monthly", label: "Every month" },
  { value: "bimonthly", label: "Every 2 months" },
  { value: "quarterly", label: "Every 3 months" },
  { value: "half_yearly", label: "Every 6 months" },
  { value: "yearly", label: "Every year" },
];
