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

/** "half_yearly" → "Half yearly". */
export const formatFrequency = (frequency: string): string => {
  const words = frequency.replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
};
