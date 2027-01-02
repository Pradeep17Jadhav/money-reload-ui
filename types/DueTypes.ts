import type {
  DueAlertUnit,
  DueMarkStatus,
  DueSource,
  DueStatus,
  RecurrenceFrequency,
  ReminderColor,
  ReminderKind,
} from "@/types/contracts/enums.generated";
import type { SubtagId, TagId } from "@/types/contracts/tagCatalog.generated";

/** How long before the due time an alert is sent. A value of 0 is the due time itself. */
/** `at` (HH:mm) is only for alerts counted in days: that clock time, `value` days before. */
export type DueAlert = { value: number; unit: DueAlertUnit; at?: string };

/** Whether the alerts of an item would reach the user, and if not, what is missing. */
export type AlertDelivery = "ready" | "telegram_missing" | "timezone_missing" | "turned_off";

/** What the user chose for an item, on all of its dates. `null` leaves what is automatic. */
export type DueSettings = {
  alerts: DueAlert[] | null;
  color: ReminderColor | null;
  tagId: TagId | null;
  subtagId: SubtagId | null;
};

/** The settings to change. No alerts goes back to the automatic ones. */
export type DueSettingsPatch = Partial<Omit<DueSettings, "alerts"> & { alerts: DueAlert[] }>;

/** One entry of the dues calendar, as `GET /dues` returns it. Amounts are integer paise. */
export type DueEntry = {
  id: string;
  source: DueSource;
  sourceId: string;
  /** The statement month (`YYYY-MM`) for a card or a loan, the date for everything else. */
  occurrence: string;
  date: string;
  time: string | null;
  title: string;
  subtitle: string | null;
  kind: ReminderKind;
  /** The type of a card, loan or investment. */
  category: string | null;
  /** The tag of a reminder or recurring item, or the one chosen for Tasks on anything else. */
  tagId: TagId | null;
  subtagId: SubtagId | null;
  color: ReminderColor | null;
  amount: number | null;
  paidAmount: number | null;
  status: DueStatus;
  doneOn: string | null;
  /** What settled it, and so what has to change to take that back. */
  settledBy: "record" | "mark" | "confirmation" | null;
  recordId: string | null;
  frequency: RecurrenceFrequency | null;
  notes: string | null;
  loanCalculationId: string | null;
  /** The Telegram alerts chosen for this item, longest first. `null` leaves the automatic ones. */
  alerts: DueAlert[] | null;
  /** The single reminder of a recurring item made before it had alerts of its own. */
  defaultAlerts?: DueAlert[] | null;
};

export type DueMarkPayload = {
  source: DueSource;
  sourceId: string;
  occurrence: string;
  status: DueMarkStatus;
  amount?: number | null;
  doneOn?: string | null;
};

export type Reminder = {
  id: string;
  title: string;
  kind: ReminderKind;
  tagId: TagId;
  subtagId: SubtagId | null;
  color: ReminderColor | null;
  date: string;
  time: string | null;
  frequency: RecurrenceFrequency | null;
  until: string | null;
  amount: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ReminderPayload = Omit<Reminder, "id" | "createdAt" | "updatedAt">;
