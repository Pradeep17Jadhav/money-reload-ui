import type {
  AmortisationOverrides,
  MonthOverride,
} from "@/types/Loan/LoanTypes";

/** The change with its unset fields removed, or `undefined` when nothing is left. */
const withoutUnset = (change: MonthOverride): MonthOverride | undefined => {
  const kept = Object.fromEntries(
    Object.entries(change).filter(([, value]) => value !== undefined),
  ) as MonthOverride;

  return Object.keys(kept).length > 0 ? kept : undefined;
};

/**
 * The figures a change is compared against: the loan as its saved terms produce it, before any
 * change. Both are what a reload of the saved scenario starts from.
 */
export type SavedTerms = {
  /** The annual rate the loan was set up with, as a percentage. */
  baseRate: number;
  /** The EMI the saved terms produce, in rupees. */
  baseEmi: number;
};

/**
 * Drops each EMI or rate change that repeats the value already in force, so the saved loan never
 * keeps an edit that changes nothing.
 *
 * Only the two standing figures are looked at. An EMI or a rate applies from its month to the end
 * of the tenure, so a later change to the same value is redundant. A prepayment or an additional
 * disbursement belongs to its one month, so two equal ones are two real payments and are kept.
 *
 * Other fields entered for the same month are kept, and a month left with nothing in it is
 * removed. Months are read in order, so a value removed earlier does not count as in force.
 */
export const dropRedundantChanges = (
  overrides: AmortisationOverrides,
  { baseRate, baseEmi }: SavedTerms,
): AmortisationOverrides => {
  const months = Object.keys(overrides)
    .map(Number)
    .sort((a, b) => a - b);
  const cleaned: AmortisationOverrides = {};
  let rateInForce = baseRate;
  let emiInForce = baseEmi;

  for (const month of months) {
    const change = overrides[month];

    if (!change) {
      continue;
    }

    const next: MonthOverride = { ...change };

    if (next.roi !== undefined) {
      if (Math.abs(next.roi - rateInForce) < 1e-9) {
        delete next.roi;
      } else {
        rateInForce = next.roi;
      }
    }

    // Exact, not rounded: a typed EMI a paisa off the in-force one is a real change to the schedule.
    if (next.emi !== undefined) {
      if (Math.abs(next.emi - emiInForce) < 1e-6) {
        delete next.emi;
      } else {
        emiInForce = next.emi;
      }
    }

    const kept = withoutUnset(next);

    if (kept) {
      cleaned[month] = kept;
    }
  }

  return cleaned;
};
