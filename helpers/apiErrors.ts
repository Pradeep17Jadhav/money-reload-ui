import { AuthErrorCode, ROOT_FIELD } from "@/types/AuthTypes";
import type { AuthErrorDetail } from "@/types/AuthTypes";
import { isApiError } from "@/services/auth";

export type AuthErrorCopy = {
  /** Form-level message for the banner. Null when the error is only field-level. */
  banner: string | null;
  /** Messages keyed by the API's field name, for rendering on an input. */
  fields: Record<string, string>;
};

/**
 * One message for every way a login can fail. The API answers an unknown
 * username, an unknown email and a wrong password with the same
 * `invalid_credentials` code, and the UI must not reintroduce the distinction
 * it was careful to remove.
 */
export const INVALID_CREDENTIALS_MESSAGE =
  "We could not sign you in with that username or email and password. Check the details and try again.";

export const GENERIC_MESSAGE = "Something went wrong on our side. Please try again.";

const BANNER_BY_CODE: Partial<Record<AuthErrorCode, string>> = {
  [AuthErrorCode.INVALID_CREDENTIALS]: INVALID_CREDENTIALS_MESSAGE,
  [AuthErrorCode.TOKEN_MISSING]:
    "Your session is no longer available. Sign in again to continue.",
  [AuthErrorCode.TOKEN_INVALID]:
    "Your session is no longer valid. Sign in again to continue.",
  [AuthErrorCode.SESSION_REVOKED]:
    "Your session was ended. Sign in again to continue.",
  [AuthErrorCode.TOKEN_EXPIRED]: "Your session has expired. Sign in again to continue.",
  [AuthErrorCode.USER_NOT_FOUND]: "We could not find that account. Sign in again to continue.",
  // A record belonging to another user returns the same 404 as one that does not
  // exist, so the copy must never imply the record exists elsewhere.
  [AuthErrorCode.LOAN_NOT_FOUND]:
    "This loan is no longer available. It may have been deleted.",
  [AuthErrorCode.INCOME_NOT_FOUND]:
    "This income entry is no longer available. It may have been deleted.",
  [AuthErrorCode.EXPENSE_NOT_FOUND]:
    "This expense is no longer available. It may have been deleted.",
  [AuthErrorCode.GOAL_NOT_FOUND]:
    "This goal is no longer available. It may have been deleted.",
  [AuthErrorCode.SALARY_NOT_FOUND]:
    "This salary is no longer available. It may have been deleted.",
  [AuthErrorCode.SALARY_ENTRY_NOT_FOUND]:
    "That change or bonus is no longer there. Refresh the page and try again.",
  [AuthErrorCode.SALARY_YEAR_EXISTS]:
    "That employer already has a salary in the next financial year. Edit that one instead.",
  [AuthErrorCode.PF_BALANCE_NOT_FOUND]:
    "This balance is no longer available. It may have been deleted.",
  [AuthErrorCode.GOLD_HOLDING_NOT_FOUND]:
    "This gold is no longer available. It may have been deleted.",
  [AuthErrorCode.CARD_NOT_FOUND]:
    "This card is no longer available. It may have been deleted.",
  [AuthErrorCode.CARD_BILL_NOT_FOUND]:
    "This bill is no longer available. It may have been deleted.",
  [AuthErrorCode.CARD_BILL_EXISTS]:
    "A bill for that month is already recorded on this card. Edit the existing one instead.",
  [AuthErrorCode.EXPENSE_INSTALLMENT_EXISTS]:
    "An instalment for that loan and month is already recorded. Edit the existing one instead.",
  [AuthErrorCode.CONFLICT]:
    "That change conflicts with something we already have. Review your details and try again.",
  [AuthErrorCode.PAYLOAD_TOO_LARGE]:
    "The details you sent were too large. Shorten them and try again.",
  [AuthErrorCode.DATABASE_UNAVAILABLE]:
    "Our database is briefly unavailable. Please try again in a moment.",
  [AuthErrorCode.DATABASE_ERROR]: GENERIC_MESSAGE,
  [AuthErrorCode.SECOND_FACTOR_REQUIRED]:
    "Confirm this with your passkey or a code from your authenticator app to continue.",
  [AuthErrorCode.SECOND_FACTOR_NOT_ENROLLED]:
    "Add a passkey or an authenticator app first. You can do that on your profile, under Sign-in security.",
  [AuthErrorCode.SECOND_FACTOR_EXPIRED]: "That took too long, or too many tries. Please start again.",
  [AuthErrorCode.SECOND_FACTOR_LAST]:
    "This is the only one you have. Add another passkey or an authenticator app before you remove it.",
  [AuthErrorCode.PASSKEY_FAILED]: "We could not verify that passkey. Please try again.",
  [AuthErrorCode.PASSKEY_NOT_FOUND]: "This passkey is no longer on your account.",
  [AuthErrorCode.AUTHENTICATOR_CODE_INVALID]:
    "That code is not right, or it was already used. Enter the next one your app shows.",
  [AuthErrorCode.AUTHENTICATOR_NOT_FOUND]: "This account no longer has an authenticator app.",
  [AuthErrorCode.RECOVERY_CODE_INVALID]:
    "That recovery code is not right, or it was already used. Check it and try again.",
  // One answer for every refusal: the page must not tell whether an account exists.
  [AuthErrorCode.PASSWORD_RESET_FAILED]:
    "We could not change the password. Check the username or email, and use a passkey or a new code that belongs to it. If it keeps failing, wait an hour before you try again.",
  [AuthErrorCode.TELEGRAM_NOT_CONFIGURED]:
    "Telegram connection is not available yet. Ask the site administrator to configure the bot secrets.",
  [AuthErrorCode.INTERNAL_ERROR]: GENERIC_MESSAGE,
  [AuthErrorCode.STOCK_HOLDING_NOT_FOUND]:
    "This holding is no longer available. It may have been deleted.",
  [AuthErrorCode.STOCK_SPLIT_FRACTIONAL]:
    "That ratio would leave a fraction of a share in at least one purchase. Check the ratio and try again.",
  [AuthErrorCode.MUTUAL_FUND_HOLDING_NOT_FOUND]:
    "This fund holding is no longer available. It may have been deleted.",
  [AuthErrorCode.HOLDING_ENTRY_NOT_FOUND]:
    "That entry is no longer there. Refresh the page and try again.",
  [AuthErrorCode.FUND_SCHEME_NOT_FOUND]:
    "No mutual fund has that scheme code. Pick the fund from the search.",
  [AuthErrorCode.SALE_EXCEEDS_HOLDING]:
    "That would sell more than you held on that date. Check the date and quantity, or the purchases recorded before it.",
  [AuthErrorCode.FUND_NAV_UNAVAILABLE]:
    "No NAV is known for that date. Enter the units allotted from your statement.",
  [AuthErrorCode.NETWORK_ERROR]:
    "We could not reach the server. Check your connection and try again.",
};

/** Codes that describe a single field rather than the submission as a whole. */
const FIELD_BY_CODE: Partial<Record<AuthErrorCode, string>> = {
  [AuthErrorCode.USERNAME_TAKEN]: "username",
  [AuthErrorCode.EMAIL_TAKEN]: "email",
};

const isRootDetail = (detail: AuthErrorDetail): boolean => detail.field === ROOT_FIELD;

const isTechnicalEnumMessage = (message: string): boolean =>
  /invalid option|expected one of|invalid enum value/i.test(message);

/**
 * Zod enum failures spell out the whole allowed set. That is developer output, not user copy —
 * and an older server may still send one even after the API has been taught not to.
 */
const toFieldMessage = (detail: AuthErrorDetail): string => {
  const message = detail.message.trim();

  if (!message) {
    return "Please check this field and try again.";
  }

  return isTechnicalEnumMessage(message)
    ? "Choose one of the available options."
    : message;
};

/**
 * Pure translation of a rejection into what the user should read. Every rule
 * lives here so no component branches on an error code, and no error code ever
 * reaches the user.
 *
 * `details` is optional in the contract, so a validation failure with no
 * details still produces a usable banner.
 */
export const getAuthErrorCopy = (error: unknown): AuthErrorCopy => {
  if (!isApiError(error)) {
    return { banner: GENERIC_MESSAGE, fields: {} };
  }

  // A problem with the request object as a whole belongs on the banner; anything
  // naming a property belongs on that input.
  const rootDetail = error.details.find(isRootDetail);

  const fieldErrors: Record<string, string> = {};

  for (const detail of error.details) {
    if (isRootDetail(detail)) {
      continue;
    }
    fieldErrors[detail.field] = toFieldMessage(detail);
  }

  const codeField = FIELD_BY_CODE[error.code];
  if (codeField && !fieldErrors[codeField]) {
    fieldErrors[codeField] =
      error.code === AuthErrorCode.USERNAME_TAKEN
        ? "That username is already registered. Try another one."
        : "That email address is already registered. Try signing in instead.";
  }

  const banner =
    BANNER_BY_CODE[error.code] ??
    (rootDetail ? toFieldMessage(rootDetail) : Object.keys(fieldErrors).length ? null : GENERIC_MESSAGE);

  return { banner, fields: fieldErrors };
};

/** The banner message alone, for callers that only surface one message. */
export const getAuthErrorBanner = (error: unknown): string | null =>
  getAuthErrorCopy(error).banner;

const RATE_LIMIT_REASON: Partial<Record<AuthErrorCode, string>> = {
  [AuthErrorCode.TOO_MANY_REQUESTS]: "Too many attempts.",
  [AuthErrorCode.AUTHENTICATOR_LOCKED]: "Too many wrong codes, so codes from your app are paused.",
};

/**
 * Rate limiting is the one case where waiting is the actual instruction, so the
 * delay the server asked for is folded into the copy.
 */
export const getRateLimitMessage = (error: unknown): string | null => {
  const reason = isApiError(error) ? RATE_LIMIT_REASON[error.code] : undefined;
  if (!isApiError(error) || !reason) {
    return null;
  }

  const waitSeconds = error.retryAfter;
  if (typeof waitSeconds !== "number") {
    return `${reason} Please wait a few minutes and try again.`;
  }

  const waitMinutes = Math.max(1, Math.ceil(waitSeconds / 60));
  return `${reason} Please try again in about ${waitMinutes} minute${
    waitMinutes === 1 ? "" : "s"
  }.`;
};

/**
 * Separates "there was no session" from "the session we stored could not be
 * verified". Only the second case means the user was signed out unexpectedly,
 * and only that case is worth explaining.
 */
export const getSessionRestoreMessage = (error: unknown): string | null => {
  if (!isApiError(error) || error.code === AuthErrorCode.TOKEN_MISSING) {
    return null;
  }

  if (error.code === AuthErrorCode.NETWORK_ERROR) {
    return "We could not check your saved session because the server was unreachable. Sign in again to continue.";
  }

  return "Your saved session is no longer valid, so we signed you out. Sign in again to continue.";
};