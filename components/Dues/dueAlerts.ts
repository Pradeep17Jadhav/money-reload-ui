import type { DueAlertUnit, DueSource } from "@/types/contracts/enums.generated";
import type { AlertDelivery, DueAlert } from "@/types/DueTypes";

/** The most alerts one item can have, and the furthest ahead of each unit. The API checks both. */
export const MAX_ALERTS = 5;
export const MAX_ALERT_VALUE: Record<DueAlertUnit, number> = { hours: 72, days: 60, weeks: 8 };

const HOURS: Record<DueAlertUnit, number> = { hours: 1, days: 24, weeks: 168 };

/** One alert as it is being typed. `at` is the due time itself. `clock` is kept from a saved alert. */
export type AlertDraft = { key: number; value: string; unit: DueAlertUnit | "at"; clock?: string };

export const ALERT_UNIT_OPTIONS: { value: AlertDraft["unit"]; label: string }[] = [
  { value: "hours", label: "Hours before" },
  { value: "days", label: "Days before" },
  { value: "weeks", label: "Weeks before" },
  { value: "at", label: "When it is due" },
];

let lastKey = 0;

export const draftOf = ({ value, unit, at }: DueAlert): AlertDraft => ({
  key: (lastKey += 1),
  value: value === 0 ? "1" : String(value),
  unit: value === 0 ? "at" : unit,
  ...(at === undefined ? {} : { clock: at }),
});

const hoursOf = ({ value, unit }: DueAlert): number => value * HOURS[unit];

/** Two alerts are the same when they fire at the same moment: the same hours, or day and clock time. */
const sameMoment = (a: DueAlert, b: DueAlert): boolean =>
  a.at === undefined && b.at === undefined
    ? hoursOf(a) === hoursOf(b)
    : a.at === b.at && a.value === b.value;

/** The alerts typed in, or what is wrong with them by row. */
export const readAlerts = (
  drafts: AlertDraft[],
): { alerts: DueAlert[]; errors: Record<number, string> } => {
  const errors: Record<number, string> = {};
  const alerts: DueAlert[] = [];

  for (const { key, value, unit, clock } of drafts) {
    const number = Number(value);
    const alert: DueAlert =
      unit === "at"
        ? { value: 0, unit: "hours" }
        : clock !== undefined && unit === "days"
          ? { value: number, unit, at: clock }
          : { value: number, unit };

    if (unit !== "at" && (!Number.isInteger(number) || number < 1 || number > MAX_ALERT_VALUE[unit])) {
      errors[key] = `Enter 1 to ${MAX_ALERT_VALUE[unit]}.`;
    } else if (alerts.some((other) => sameMoment(other, alert))) {
      errors[key] = "This alert is already in the list.";
    } else {
      alerts.push(alert);
    }
  }

  return { alerts, errors };
};

/** "1 week, 2 days and 3 hours before", with the due time last. */
/** "18:00" as "6:00 PM". */
const clockText = (time: string): string => {
  const [hours, minutes] = time.split(":").map(Number);

  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
};

export const alertsText = (alerts: DueAlert[]): string => {
  const wordsOf = ({ value, unit }: DueAlert) => `${value} ${value === 1 ? unit.slice(0, -1) : unit}`;
  const before = alerts
    .filter(({ value, at }) => value > 0 && at === undefined)
    .map(wordsOf);
  const timed = alerts
    .filter(({ value, at }) => value > 0 && at !== undefined)
    .map((alert) => `${wordsOf(alert)} before at ${clockText(alert.at ?? "")}`);
  const parts = [
    ...before.map((text, index) => (index === before.length - 1 ? `${text} before` : text)),
    ...timed,
  ];
  if (alerts.some(({ value }) => value === 0)) parts.push("when it is due");
  const text = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];

  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
};

/** The single reminder a recurring item had before alerts, "3_days", as an alert. */
export const reminderAlerts = (offset: string): DueAlert[] => {
  const days = Number.parseInt(offset, 10);

  return days > 0 ? [{ value: days, unit: "days" }] : [];
};

/** What is sent for an item with no alerts of its own. `isEvent` is a date with nothing to pay. */
export const automaticAlertsText = (source: DueSource, isEvent: boolean): string => {
  switch (source) {
    case "card_due":
    case "loan_emi":
    case "loan_payment":
      return "one is sent in the week before it is due.";
    case "card_statement":
      return "one is sent on the bill date.";
    case "fund_sip":
      return "one is sent the day before.";
    case "investment":
      return isEvent ? "one is sent in the month before." : "one is sent the day before.";
    case "recurring":
      return "only the reminder set in the Telegram bot is sent, if any.";
    default:
      return "none are sent.";
  }
};

/** What to tell the user after saving alerts that would not reach them. */
export const deliveryText = (delivery: AlertDelivery): string | null => {
  switch (delivery) {
    case "telegram_missing":
      return "Connect Telegram in your profile to receive the alerts.";
    case "timezone_missing":
      return "Set your time zone in the Telegram bot to receive the alerts.";
    case "turned_off":
      return "Reminders are turned off in the Telegram bot settings.";
    default:
      return null;
  }
};
