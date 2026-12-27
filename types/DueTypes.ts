import type {
  DueMarkStatus,
  DueSource,
  DueStatus,
  RecurrenceFrequency,
  ReminderCategory,
  ReminderColor,
  ReminderKind,
} from "@/types/contracts/enums.generated";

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
  category: string | null;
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
  category: ReminderCategory;
  color: ReminderColor | null;
  date: string;
  time: string | null;
  frequency: RecurrenceFrequency | null;
  until: string | null;
  amount: number | null;
  remindDaysBefore: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ReminderPayload = Omit<Reminder, "id" | "createdAt" | "updatedAt">;
