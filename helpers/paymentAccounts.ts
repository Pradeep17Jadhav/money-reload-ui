import { LEGACY_UPI_APP_MODES, labelForEnumValue } from "@/constants/records";

/** Modes whose money leaves a bank account. */
export const BANK_ACCOUNT_PAYMENT_MODES = ["cheque", "upi", "neft", "imps", "nach", "net_banking", "dd", "bank_app", "phonepe", "gpay", "paytm", "cred"] as const;

export const isBankMode = (mode: string): boolean =>
  (BANK_ACCOUNT_PAYMENT_MODES as readonly string[]).includes(mode);

/** How a stored mode reads in a form: an app-only mode is UPI with that app. */
export const asUpiChoice = (
  mode: string,
  upiApp?: string | null
): { mode: string; upiApp: string } =>
  LEGACY_UPI_APP_MODES.includes(mode)
    ? { mode: "upi", upiApp: upiApp ?? mode }
    : { mode, upiApp: upiApp ?? "" };

/** "UPI · Google Pay" for a UPI payment with its app, else the mode. */
export const paymentLabel = (mode: string, upiApp?: string | null): string =>
  upiApp ? `${labelForEnumValue(mode)} · ${labelForEnumValue(upiApp)}` : labelForEnumValue(mode);
