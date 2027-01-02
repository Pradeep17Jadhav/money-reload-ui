import type { ElementType } from "react";
import AlarmOutlinedIcon from "uireload/icons/AlarmOutlined";
import BankOutlinedIcon from "uireload/icons/BankOutlined";
import BoltOutlinedIcon from "uireload/icons/BoltOutlined";
import BuildOutlinedIcon from "uireload/icons/BuildOutlined";
import CakeOutlinedIcon from "uireload/icons/CakeOutlined";
import CarOutlinedIcon from "uireload/icons/CarOutlined";
import CartOutlinedIcon from "uireload/icons/CartOutlined";
import CelebrateOutlinedIcon from "uireload/icons/CelebrateOutlined";
import CreditCardOutlinedIcon from "uireload/icons/CreditCardOutlined";
import EventOutlinedIcon from "uireload/icons/EventOutlined";
import EventRepeatOutlinedIcon from "uireload/icons/EventRepeatOutlined";
import FlameOutlinedIcon from "uireload/icons/FlameOutlined";
import FlightOutlinedIcon from "uireload/icons/FlightOutlined";
import GavelOutlinedIcon from "uireload/icons/GavelOutlined";
import GroupsOutlinedIcon from "uireload/icons/GroupsOutlined";
import HeartOutlinedIcon from "uireload/icons/HeartOutlined";
import HomeOutlinedIcon from "uireload/icons/HomeOutlined";
import LaundryOutlinedIcon from "uireload/icons/LaundryOutlined";
import MedicalKitOutlinedIcon from "uireload/icons/MedicalKitOutlined";
import PersonOutlinedIcon from "uireload/icons/PersonOutlined";
import PiggyBankOutlinedIcon from "uireload/icons/PiggyBankOutlined";
import ReceiptLongOutlinedIcon from "uireload/icons/ReceiptLongOutlined";
import ReceiptOutlinedIcon from "uireload/icons/ReceiptOutlined";
import SchoolOutlinedIcon from "uireload/icons/SchoolOutlined";
import ShieldOutlinedIcon from "uireload/icons/ShieldOutlined";
import SubscriptionsOutlinedIcon from "uireload/icons/SubscriptionsOutlined";
import TrendingUpIcon from "uireload/icons/TrendingUp";
import WaterDropOutlinedIcon from "uireload/icons/WaterDropOutlined";
import WifiIcon from "uireload/icons/Wifi";
import type {
  DueSource,
  ReminderCategory,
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

type CategoryInfo = {
  label: string;
  kind: ReminderKind | null;
  icon: ElementType;
  color: ReminderColor;
};

/** Every category of a reminder. `kind: null` fits a bill, an event and a task alike. */
export const REMINDER_CATEGORY_INFO: Record<ReminderCategory, CategoryInfo> = {
  electricity: { label: "Electricity", kind: "bill", icon: BoltOutlinedIcon, color: "amber" },
  gas: { label: "Gas", kind: "bill", icon: FlameOutlinedIcon, color: "orange" },
  water: { label: "Water", kind: "bill", icon: WaterDropOutlinedIcon, color: "blue" },
  internet_phone: { label: "Internet and phone", kind: "bill", icon: WifiIcon, color: "indigo" },
  rent: { label: "Rent", kind: "bill", icon: HomeOutlinedIcon, color: "purple" },
  maintenance: { label: "Maintenance", kind: "bill", icon: BuildOutlinedIcon, color: "teal" },
  insurance: { label: "Insurance", kind: "bill", icon: ShieldOutlinedIcon, color: "green" },
  education: { label: "School and fees", kind: "bill", icon: SchoolOutlinedIcon, color: "blue" },
  tax: { label: "Tax", kind: "bill", icon: GavelOutlinedIcon, color: "gray" },
  other_bill: { label: "Other bill", kind: "bill", icon: ReceiptOutlinedIcon, color: "amber" },
  birthday: { label: "Birthday", kind: "event", icon: CakeOutlinedIcon, color: "pink" },
  anniversary: { label: "Anniversary", kind: "event", icon: HeartOutlinedIcon, color: "pink" },
  ceremony: {
    label: "Ceremony (naming, wedding)",
    kind: "event",
    icon: CelebrateOutlinedIcon,
    color: "purple",
  },
  festival: { label: "Festival", kind: "event", icon: CelebrateOutlinedIcon, color: "orange" },
  appointment: { label: "Appointment", kind: "event", icon: EventOutlinedIcon, color: "teal" },
  travel: { label: "Travel", kind: "event", icon: FlightOutlinedIcon, color: "blue" },
  meeting: { label: "Meeting", kind: "task", icon: GroupsOutlinedIcon, color: "indigo" },
  laundry: { label: "Laundry", kind: "task", icon: LaundryOutlinedIcon, color: "teal" },
  vehicle: { label: "Car and bike", kind: "task", icon: CarOutlinedIcon, color: "gray" },
  household: { label: "Household", kind: "task", icon: HomeOutlinedIcon, color: "green" },
  shopping: { label: "Shopping", kind: "task", icon: CartOutlinedIcon, color: "orange" },
  health: { label: "Health", kind: "task", icon: MedicalKitOutlinedIcon, color: "red" },
  personal: { label: "Personal", kind: "task", icon: PersonOutlinedIcon, color: "purple" },
  other: { label: "Other", kind: null, icon: AlarmOutlinedIcon, color: "gray" },
};

/** How an entry looks when it has no category or colour of its own. */
export const DUE_SOURCE_INFO: Record<
  DueSource,
  { label: string; icon: ElementType; color: ReminderColor }
> = {
  card_statement: { label: "Card bill date", icon: ReceiptLongOutlinedIcon, color: "blue" },
  card_due: { label: "Card due date", icon: CreditCardOutlinedIcon, color: "amber" },
  recurring: { label: "Recurring", icon: EventRepeatOutlinedIcon, color: "purple" },
  recurring_statement: { label: "Bill date", icon: ReceiptLongOutlinedIcon, color: "purple" },
  loan_emi: { label: "Loan EMI", icon: BankOutlinedIcon, color: "orange" },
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

export const categoryOptionsFor = (kind: ReminderKind) =>
  (Object.entries(REMINDER_CATEGORY_INFO) as [ReminderCategory, CategoryInfo][])
    .filter(([, info]) => info.kind === kind || (info.kind === null && kind !== "bill"))
    .map(([value, info]) => ({ value, label: info.label }));

/** What can be filed under a category: items whose own type says only "loan" or "SIP". */
export const CATEGORISED_SOURCES: DueSource[] = ["loan_emi", "investment", "fund_sip"];

const ITEM_CATEGORIES: ReminderCategory[] = [
  "household",
  "vehicle",
  "education",
  "health",
  "insurance",
  "tax",
  "travel",
  "ceremony",
  "personal",
  "other",
];

export const ITEM_CATEGORY_OPTIONS = [
  { value: "", label: "None" },
  ...ITEM_CATEGORIES.map((value) => ({ value, label: REMINDER_CATEGORY_INFO[value].label })),
];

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
