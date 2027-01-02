import type { ElementType } from "react";
import {
  CONTRIBUTION_INFO,
  DUE_COLORS,
  DUE_SOURCE_INFO,
  REMINDER_CATEGORY_INFO,
  SUBSCRIPTION_ICON,
} from "@/constants/dues";
import { daysBetweenDateOnly, formatDateOnly, toDateOnly } from "@/helpers/dates";
import { formatPaise } from "@/helpers/money";
import type { DuesQuery } from "@/services/finance/dues";
import type { ReminderCategory, ReminderColor } from "@/types/contracts/enums.generated";
import { TAG_CATALOG } from "@/types/contracts/tagCatalog.generated";
import type { DueEntry } from "@/types/DueTypes";

/** How far back the overdue and done lists look from today. */
const LOOK_BACK_DAYS = 28;
/** How far past today the upcoming list and the current month look. */
const LOOK_AHEAD_DAYS = 28;

export type DueTab = "upcoming" | "overdue" | "done";

const addDays = (date: string, days: number): string => {
  const [year, month, day] = date.split("-").map(Number);

  return toDateOnly(new Date(year, month - 1, day + days));
};

export const monthEnd = (month: string): string => {
  const [year, number] = month.split("-").map(Number);

  return `${month}-${String(new Date(year, number, 0).getDate()).padStart(2, "0")}`;
};

/** What to ask for: the month, and around today what is still open or about to come. */
export const duesWindow = (month: string, today: string): DuesQuery => {
  const from = `${month}-01`;
  const to = monthEnd(month);

  if (month !== today.slice(0, 7)) return { from, to, today };

  const ahead = addDays(today, LOOK_AHEAD_DAYS);

  return { from: addDays(today, -LOOK_BACK_DAYS), to: ahead > to ? ahead : to, today };
};

const tabOf = (entry: DueEntry): DueTab =>
  entry.status === "upcoming" || entry.status === "overdue" ? entry.status : "done";

/** The day a bill is generated, of a card or a recurring item, rather than the day it is due. */
const isStatement = ({ source }: DueEntry): boolean =>
  source === "card_statement" || source === "recurring_statement";

const FREQUENT: (string | null)[] = ["daily", "weekly", "biweekly"];

/** What comes round within weeks is listed once, for its next day; the calendar shows the rest. */
const nextOnly = (entries: DueEntry[]): DueEntry[] => {
  const seen = new Set<string>();

  return entries.filter((entry) => {
    if (!FREQUENT.includes(entry.frequency)) return true;
    const key = `${entry.source}:${entry.sourceId}`;
    if (seen.has(key)) return false;
    seen.add(key);

    return true;
  });
};

const sum = (entries: DueEntry[]): number =>
  entries.reduce(
    // A statement day carries the same bill as its due day, so only bills count.
    (total, entry) =>
      entry.kind === "bill" ? total + (entry.paidAmount ?? entry.amount ?? 0) : total,
    0,
  );

export type DuesOverview = {
  /** The entries of the month on screen, for the calendar. */
  month: DueEntry[];
  lists: Record<DueTab, DueEntry[]>;
  totals: Record<DueTab, number>;
  cleared: number;
  countable: number;
};

/**
 * With `today`, the lists cover 28 days: upcoming up to 28 days ahead, overdue and done back 28 days.
 * The totals stay on the month, and overdue counts every overdue entry.
 */
export const buildOverview = (
  entries: DueEntry[],
  month: string,
  today?: string,
): DuesOverview => {
  const ofMonth = entries.filter((entry) => entry.date.startsWith(month));
  const inTab = (from: DueEntry[], tab: DueTab) => from.filter((entry) => tabOf(entry) === tab);
  const overdue = inTab(entries, "overdue");
  const doneOfMonth = inTab(ofMonth, "done").reverse();
  // Events pass by themselves and a skipped entry asks for nothing, so neither is progress.
  const countable = ofMonth.filter(
    (entry) => entry.status !== "past" && entry.status !== "skipped" && entry.kind !== "event",
  );

  const upcomingAll = nextOnly(inTab(entries, "upcoming"));
  const lists: Record<DueTab, DueEntry[]> =
    today === undefined
      ? { upcoming: upcomingAll, overdue, done: doneOfMonth }
      : {
          upcoming: upcomingAll.filter(
            (entry) => entry.date <= addDays(today, LOOK_AHEAD_DAYS),
          ),
          overdue: overdue.filter((entry) => entry.date >= addDays(today, -LOOK_BACK_DAYS)),
          done: inTab(entries, "done")
            .filter(
              (entry) =>
                entry.date >= addDays(today, -LOOK_BACK_DAYS) && entry.date <= today,
            )
            .reverse(),
        };

  return {
    month: ofMonth,
    lists,
    totals: {
      upcoming: sum(inTab(ofMonth, "upcoming")),
      overdue: sum(overdue),
      done: sum(doneOfMonth.filter((entry) => entry.status === "done")),
    },
    cleared: countable.filter((entry) => entry.status === "done").length,
    countable: countable.length,
  };
};

export const groupByDate = (entries: DueEntry[]): Map<string, DueEntry[]> => {
  const byDate = new Map<string, DueEntry[]>();
  for (const entry of entries) {
    byDate.set(entry.date, [...(byDate.get(entry.date) ?? []), entry]);
  }

  return byDate;
};

/** The heading of an upcoming day, counted from today. */
export const upcomingTitle = (days: number): string => {
  if (days <= 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === 2) return "Day after tomorrow";
  if (days <= 7) return `In ${days} days`;
  if (days <= 14) return "Next week";

  return "Later";
};

/** The upcoming list, sorted by date and grouped under day headings in the order they first appear. */
export const upcomingSections = (
  entries: DueEntry[],
  today: string,
): { title: string; entries: DueEntry[] }[] => {
  const sections = new Map<string, DueEntry[]>();
  const sorted = [...entries].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  for (const entry of sorted) {
    const title = upcomingTitle(daysBetweenDateOnly(today, entry.date));
    sections.set(title, [...(sections.get(title) ?? []), entry]);
  }

  return [...sections].map(([title, sectionEntries]) => ({ title, entries: sectionEntries }));
};

/** The headings of a day's list, in the order they are shown. */
export const TYPE_TITLES = [
  "Loan EMIs",
  "RD / SIP installments",
  "Card bills",
  "Recurring",
  "Bills",
  "Tasks",
  "Events",
] as const;

/** The heading an entry is listed under on a day: what kind of thing it is. */
export const typeTitle = (entry: DueEntry): (typeof TYPE_TITLES)[number] => {
  switch (entry.source) {
    case "loan_emi":
      return "Loan EMIs";
    case "investment":
    case "fund_sip":
      return "RD / SIP installments";
    case "card_statement":
    case "card_due":
      return "Card bills";
    case "recurring":
    case "recurring_statement":
      return "Recurring";
    case "reminder":
      if (entry.kind === "event") return "Events";

      return entry.kind === "bill" ? "Bills" : "Tasks";
  }
};

/** A day's entries under their type headings. Types with nothing on the day are left out. */
export const groupByType = (entries: DueEntry[]): { title: string; entries: DueEntry[] }[] =>
  TYPE_TITLES.map((title) => ({
    title,
    entries: entries.filter((entry) => typeTitle(entry) === title),
  })).filter((section) => section.entries.length > 0);

/** "Due in 3 days", "2 days late", "Paid on 5 Mar 2026". */
export const dueText = (entry: DueEntry, today: string): string => {
  const isBill = entry.kind === "bill";

  switch (entry.status) {
    case "done": {
      if (entry.source === "card_statement") return "Bill received";
      const verb = isBill ? "Paid" : "Done";

      return entry.doneOn ? `${verb} on ${formatDateOnly(entry.doneOn)}` : verb;
    }
    case "skipped":
      return "Skipped";
    case "past":
      if (isStatement(entry)) return "Bill generated";

      return isBill ? "Before you added it" : "Past";
    default: {
      const days = daysBetweenDateOnly(today, entry.date);
      if (days < 0) return days === -1 ? "1 day late" : `${-days} days late`;
      const lead = isStatement(entry) ? "Bill comes" : isBill ? "Due" : "";
      const when = days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`;
      const text = lead ? `${lead} ${when}` : when;

      return text.charAt(0).toUpperCase() + text.slice(1);
    }
  }
};

/** "18:30" as "6:30 PM". */
export const formatTime = (time: string): string => {
  const [hours, minutes] = time.split(":").map(Number);

  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
};

export const amountText = (entry: DueEntry): string | null => {
  const amount = entry.paidAmount ?? entry.amount;

  return amount === null ? null : formatPaise(amount);
};

export const dueLook = (
  entry: DueEntry,
): { icon: ElementType; color: string; label: string } => {
  const source = DUE_SOURCE_INFO[entry.source];

  if (entry.source === "reminder") {
    const category =
      REMINDER_CATEGORY_INFO[entry.category as ReminderCategory] ?? REMINDER_CATEGORY_INFO.other;

    return {
      icon: category.icon,
      color: DUE_COLORS[entry.color ?? category.color].value,
      label: category.label,
    };
  }

  const withOwn = (look: { icon: ElementType; color: ReminderColor; label: string }) => {
    const own = entry.ownCategory && REMINDER_CATEGORY_INFO[entry.ownCategory];

    return {
      icon: own ? own.icon : look.icon,
      color: DUE_COLORS[entry.color ?? look.color].value,
      label: own ? `${look.label} · ${own.label}` : look.label,
    };
  };

  if (entry.source === "investment") {
    const look = entry.kind === "bill" ? CONTRIBUTION_INFO[entry.category ?? ""] : undefined;

    return withOwn(look ?? { ...source, label: "Investment matures" });
  }

  if (entry.source === "recurring" && entry.category !== null) {
    const isSubscription = entry.category === "subscriptions";
    const tag = TAG_CATALOG.find(({ id }) => id === entry.category);

    return withOwn({
      icon: isSubscription ? SUBSCRIPTION_ICON : source.icon,
      color: source.color,
      label: isSubscription ? "Subscription" : tag ? `${source.label} · ${tag.label}` : source.label,
    });
  }

  return withOwn(source);
};

/** The title on a day of the calendar, where the two dates of a card have to be told apart. */
export const shortTitle = (entry: DueEntry): string => {
  if (isStatement(entry)) return `Bill: ${entry.title}`;

  if (entry.source === "card_due") return `Due: ${entry.title}`;

  return entry.source === "fund_sip" ? `SIP: ${entry.title}` : entry.title;
};

/** Whether it can still be marked. An event only passes; a missed bill date can be ticked late. */
export const canComplete = (entry: DueEntry): boolean =>
  entry.status !== "done" &&
  entry.status !== "skipped" &&
  (entry.kind !== "event" || entry.source === "card_statement");

/**
 * Whether it can be marked paid or done now. A fund SIP is paid by buying units, at a price that
 * is only known from its day on.
 */
export const canCompleteNow = (entry: DueEntry, today: string): boolean =>
  canComplete(entry) && (entry.source !== "fund_sip" || entry.date <= today);

/** What the button that settles an entry says. */
export const doneLabel = (entry: DueEntry): string => {
  if (entry.source === "card_statement") return "Mark bill received";

  return entry.kind === "bill" ? "Mark paid" : "Mark done";
};

/** A card payment has a choice to make, and a changing amount has to be entered first. */
export const needsDetails = (entry: DueEntry): boolean => entry.source === "card_due";
