import { SUBSCRIPTION_ICON } from "@/constants/dues";
import { TAG_ICON_COMPONENTS } from "@/constants/tagIcons";
import { findSubtag, findTag } from "@/constants/tags";
import type { SubtagId, TagId } from "@/constants/tags";
import { daysBetweenDateOnly } from "@/helpers/dates";
import { monthlyEquivalent, yearlyEquivalent } from "@/sdk/finance/recurring";
import type { DueEntry } from "@/types/DueTypes";
import type { RecurringItem } from "@/types/FinanceTypes";

export type RecurringTab = "active" | "paused" | "stopped";

/** What people add most, to fill in the name and the tag with one tap. */
export const QUICK_PICKS: { title: string; tagId: TagId; subtagId: SubtagId; isVariable?: boolean }[] = [
  { title: "Rent", tagId: "bills", subtagId: "rent" },
  { title: "Postpaid bill", tagId: "bills", subtagId: "postpaid_bill", isVariable: true },
  { title: "Electricity", tagId: "bills", subtagId: "electricity", isVariable: true },
  { title: "Internet", tagId: "bills", subtagId: "internet" },
  { title: "Gas", tagId: "bills", subtagId: "gas", isVariable: true },
  { title: "Water", tagId: "bills", subtagId: "water", isVariable: true },
  { title: "House help", tagId: "bills", subtagId: "househelp" },
  { title: "Maintenance", tagId: "home", subtagId: "maintenance" },
];

/** The icon and the name of a tag, or nothing without one. */
export const categoryLook = (tagId: string | null, subtagId: string | null) => {
  const tag = findTag(tagId as TagId | null);
  if (!tag) return null;
  const subtag = findSubtag(tag.id, subtagId as SubtagId | null);

  return {
    icon:
      TAG_ICON_COMPONENTS[(subtag ?? tag).icon] ??
      (tagId === "subscriptions" ? SUBSCRIPTION_ICON : undefined),
    label: subtag ? `${tag.label} · ${subtag.label}` : tag.label,
  };
};

/**
 * An item as the Tasks entry it stands for: its oldest overdue one, or else its next one. Tasks knows
 * the colour and what is overdue; what is further ahead than Tasks looks comes from the item.
 */
export const entryOf = (item: RecurringItem, dues: DueEntry[], today: string): DueEntry => {
  const own = dues.filter(({ source, sourceId }) => source === "recurring" && sourceId === item.id);
  const date = item.nextDueDate ?? item.anchorDate;
  const found =
    own.find(({ status }) => status === "overdue") ??
    own.find((entry) => entry.date === date) ??
    own.find((entry) => entry.date >= today);
  if (found && item.status === "active") return found;

  return {
    id: `recurring:${item.id}:${date}`,
    source: "recurring",
    sourceId: item.id,
    occurrence: date,
    date,
    time: null,
    title: item.title,
    subtitle: null,
    kind: "bill",
    category: null,
    tagId: item.tagId,
    subtagId: item.subtagId,
    color: own[0]?.color ?? null,
    amount: item.fixedAmount,
    paidAmount: null,
    status: item.dueState === "paid" ? "done" : "upcoming",
    doneOn: null,
    settledBy: null,
    recordId: null,
    frequency: item.frequency,
    notes: item.notes,
    loanCalculationId: null,
    alerts: null,
  };
};

/** The active items in the order they need attention. A settled one waits at the end. */
export const activeSections = (entries: DueEntry[], today: string) => {
  const sections = [
    { title: "Overdue", entries: [] as DueEntry[] },
    { title: "Today", entries: [] as DueEntry[] },
    { title: "Next 7 days", entries: [] as DueEntry[] },
    { title: "Later", entries: [] as DueEntry[] },
    { title: "Settled this time", entries: [] as DueEntry[] },
  ];
  for (const entry of [...entries].sort((a, b) => a.date.localeCompare(b.date))) {
    const days = daysBetweenDateOnly(today, entry.date);
    const isSettled = entry.status === "done" || entry.status === "skipped";
    const index = isSettled ? 4 : entry.status === "overdue" ? 0 : days <= 0 ? 1 : days <= 7 ? 2 : 3;
    sections[index].entries.push(entry);
  }

  return sections.filter((section) => section.entries.length > 0);
};

/** What the active items cost, in paise. One whose amount changes each time is only counted. */
export const recurringTotals = (items: RecurringItem[]) => {
  const active = items.filter(({ status }) => status === "active");
  const sum = (convert: (amount: number, frequency: string) => number) =>
    active.reduce((total, item) => total + convert(item.fixedAmount ?? 0, item.frequency), 0);

  return {
    active: active.length,
    variable: active.filter(({ fixedAmount }) => fixedAmount === null).length,
    monthly: sum(monthlyEquivalent),
    yearly: sum(yearlyEquivalent),
  };
};
