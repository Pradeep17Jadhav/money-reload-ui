/**
 * How often a recurring payment falls due, per year. Keys match the API's
 * `RecurrenceFrequency` values; kept as plain strings so this module has no
 * app dependencies.
 */
export const OCCURRENCES_PER_YEAR: Record<string, number> = {
  daily: 365,
  weekly: 52,
  biweekly: 26,
  monthly: 12,
  bimonthly: 6,
  quarterly: 4,
  half_yearly: 2,
  yearly: 1,
};

/**
 * The monthly cost of a recurring amount, in the same integer units it was given
 * in (paise in, paise out), rounded to the nearest unit. Unknown frequencies
 * count as monthly.
 */
export const monthlyEquivalent = (
  amount: number,
  frequency: string,
): number => {
  const perYear = OCCURRENCES_PER_YEAR[frequency] ?? 12;
  return Math.round((amount * perYear) / 12);
};

/** The yearly cost of a recurring amount, in the units it was given in. */
export const yearlyEquivalent = (amount: number, frequency: string): number =>
  Math.round(amount * (OCCURRENCES_PER_YEAR[frequency] ?? 12));

/** Whether a cycle is counted in months, so that its dates are days of a month. */
export const isMonthBased = (frequency: string): boolean =>
  ["monthly", "bimonthly", "quarterly", "half_yearly", "yearly"].includes(frequency);

/**
 * The `frequencyDay` the API keeps for a cycle that has a due date on `date` (`YYYY-MM-DD`): the day
 * of the month, the weekday from 1 for Sunday, or `null` for a daily one.
 */
export const frequencyDayOf = (date: string, frequency: string): number | null => {
  const [year, month, day] = date.split("-").map(Number);
  if (isMonthBased(frequency)) return day;

  return frequency === "daily" ? null : new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 1;
};

/**
 * The day the bill for a due date is generated: the last `billDay` before it. A bill day after the
 * due day falls in the month before. The API works it out the same way.
 */
export const billDateFor = (dueDate: string, billDay: number, dueDay?: number | null): string => {
  const [year, month, day] = dueDate.split("-").map(Number);
  const first = new Date(Date.UTC(year, month - 1 - (billDay <= (dueDay ?? day) ? 0 : 1), 1));
  const lastDay = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0));
  lastDay.setUTCDate(Math.min(billDay, lastDay.getUTCDate()));

  return lastDay.toISOString().slice(0, 10);
};

/** 3 → "3rd". */
export const ordinal = (day: number): string => {
  const isTeen = day % 100 > 10 && day % 100 < 14;

  return `${day}${isTeen ? "th" : (["th", "st", "nd", "rd"][day % 10] ?? "th")}`;
};

/** "half_yearly" → "Half yearly". */
export const formatFrequency = (frequency: string): string => {
  const words = frequency.replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
};
