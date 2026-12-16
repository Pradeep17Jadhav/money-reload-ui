/**
 * Short fallback copy for the calculator tiles.
 *
 * The remote config owns each tile's label, image and destination and may supply
 * its own `description`. These hints only fill the gap for known tools so the
 * cards do not read as bare labels; a newly configured calculator simply has no
 * hint until one is added here.
 */
export const CALCULATOR_HINTS: Record<string, string> = {
  "/income-tax-calculator": "Estimate tax under the old and new regimes.",
  "/sip-calculator": "Plan monthly investments with annual step-ups.",
  "/lumpsum-calculator": "See how a one-time investment grows.",
  "/fd-calculator": "Check fixed deposit maturity and interest.",
  "/rd-calculator": "Track recurring deposit returns.",
  "/loan-emi-calculator": "Work out EMI, interest and prepayments.",
  "/mortgage-calculator": "Plan your home loan repayments.",
  "/personal-loan-calculator": "Compare personal loan EMIs.",
};

/** Which shelf each calculator sits on in the hub. Unknown paths land under "More tools". */
export const CALCULATOR_CATEGORIES: Record<string, string> = {
  "/sip-calculator": "Investing",
  "/lumpsum-calculator": "Investing",
  "/fd-calculator": "Saving",
  "/rd-calculator": "Saving",
  "/loan-emi-calculator": "Borrowing",
  "/mortgage-calculator": "Borrowing",
  "/personal-loan-calculator": "Borrowing",
  "/income-tax-calculator": "Tax",
};

export const CALCULATOR_CATEGORY_ORDER = [
  "Investing",
  "Saving",
  "Borrowing",
  "Tax",
  "More tools",
];
