import type { Card } from "@/types/FinanceTypes";

export type DerivedBillDates = {
  /** `YYYY-MM-DD`. */
  generationDate: string;
  /** `YYYY-MM-DD`. May fall in the month after `month`. */
  dueDate: string;
};

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

const pad = (value: number): string => String(value).padStart(2, "0");

/** A day above the month's real length is clamped, so a cycle on the 31st still works. */
const dateWithClampedDay = (year: number, monthIndex: number, day: number): string => {
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const clamped = Math.min(day, lastDay);

  return `${year}-${pad(monthIndex + 1)}-${pad(clamped)}`;
};

/**
 * The same derivation the API performs when a bill is saved, mirrored here so the dialog can
 * show the dates before the request is made.
 *
 * This is a preview, not a second source of truth: the dates the API returns are what the table
 * displays. Keeping the rule identical means the preview never disagrees with the saved bill.
 *
 * When the due day is on or before the generation day, the due date belongs to the following
 * month — a statement generated on the 25th and due on the 5th is due next month.
 */
export const deriveBillDates = (
  month: string,
  generationDay: number | null,
  dueDay: number | null
): DerivedBillDates | null => {
  if (!MONTH_PATTERN.test(month) || generationDay === null || dueDay === null) {
    return null;
  }

  const year = Number(month.slice(0, 4));
  const monthIndex = Number(month.slice(5, 7)) - 1;

  const generationDate = dateWithClampedDay(year, monthIndex, generationDay);

  let dueYear = year;
  let dueMonthIndex = monthIndex;

  if (dueDay <= generationDay) {
    dueMonthIndex += 1;

    if (dueMonthIndex > 11) {
      dueMonthIndex = 0;
      dueYear += 1;
    }
  }

  return {
    generationDate,
    dueDate: dateWithClampedDay(dueYear, dueMonthIndex, dueDay),
  };
};

/**
 * The statement month, `YYYY-MM`, that a purchase made on `date` falls on. One made on the
 * generation day is on that statement. The API places purchases by the same rule.
 */
export const statementMonthOf = (date: string, generationDay: number): string => {
  const year = Number(date.slice(0, 4));
  const monthIndex = Number(date.slice(5, 7)) - 1;
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const offset = Number(date.slice(8, 10)) <= Math.min(generationDay, lastDay) ? 0 : 1;

  return new Date(Date.UTC(year, monthIndex + offset, 1)).toISOString().slice(0, 7);
};

/** Whether a card can carry bills at all: credit, with both cycle days recorded. */
export const canHaveBills = (card: Card | null): boolean =>
  card !== null &&
  card.cardType === "credit" &&
  card.billGenerationDay !== null &&
  card.billDueDay !== null;
