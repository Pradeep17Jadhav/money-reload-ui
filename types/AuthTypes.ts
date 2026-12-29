export enum Gender {
  FEMALE = "female",
  MALE = "male",
  OTHER = "other",
}

export enum AuthErrorCode {
  VALIDATION_FAILED = "validation_failed",
  INVALID_CREDENTIALS = "invalid_credentials",
  TOKEN_MISSING = "token_missing",
  TOKEN_INVALID = "token_invalid",
  TOKEN_EXPIRED = "token_expired",
  SESSION_REVOKED = "session_revoked",
  NOT_FOUND = "not_found",
  USER_NOT_FOUND = "user_not_found",
  LOAN_NOT_FOUND = "loan_not_found",
  INCOME_NOT_FOUND = "income_not_found",
  EXPENSE_NOT_FOUND = "expense_not_found",
  GOAL_NOT_FOUND = "goal_not_found",
  SALARY_NOT_FOUND = "salary_not_found",
  SALARY_ENTRY_NOT_FOUND = "salary_entry_not_found",
  SALARY_YEAR_EXISTS = "salary_year_exists",
  PF_BALANCE_NOT_FOUND = "pf_balance_not_found",
  GOLD_HOLDING_NOT_FOUND = "gold_holding_not_found",
  CARD_NOT_FOUND = "card_not_found",
  CARD_BILL_NOT_FOUND = "card_bill_not_found",
  CARD_BILL_EXISTS = "card_bill_exists",
  EXPENSE_INSTALLMENT_EXISTS = "expense_installment_exists",
  USERNAME_TAKEN = "username_taken",
  EMAIL_TAKEN = "email_taken",
  CONFLICT = "conflict",
  PAYLOAD_TOO_LARGE = "payload_too_large",
  TOO_MANY_REQUESTS = "too_many_requests",
  INTERNAL_ERROR = "internal_error",
  DATABASE_ERROR = "database_error",
  DATABASE_UNAVAILABLE = "database_unavailable",
  TELEGRAM_NOT_CONFIGURED = "telegram_not_configured",
  STOCK_HOLDING_NOT_FOUND = "stock_holding_not_found",
  STOCK_SPLIT_FRACTIONAL = "stock_split_fractional",
  MUTUAL_FUND_HOLDING_NOT_FOUND = "mutual_fund_holding_not_found",
  HOLDING_ENTRY_NOT_FOUND = "holding_entry_not_found",
  FUND_SCHEME_NOT_FOUND = "fund_scheme_not_found",
  REMINDER_NOT_FOUND = "reminder_not_found",
  DUE_NOT_FOUND = "due_not_found",
  SALE_EXCEEDS_HOLDING = "sale_exceeds_holding",
  FUND_NAV_UNAVAILABLE = "fund_nav_unavailable",
  /**
   * Not part of the API catalogue. Raised when the request never produced a
   * response (offline, DNS failure, CORS rejection, abort). Distinguished from
   * a server rejection so that a transport failure does not clear a session
   * that may still be perfectly valid.
   */
  NETWORK_ERROR = "network_error",
}

export enum AuthFieldErrorCode {
  FIELD_REQUIRED = "field_required",
  FIELD_TOO_SHORT = "field_too_short",
  FIELD_TOO_LONG = "field_too_long",
  FIELD_INVALID_FORMAT = "field_invalid_format",
  FIELD_INVALID_TYPE = "field_invalid_type",
  FIELD_INVALID = "field_invalid",
}

/**
 * The sentinel the API uses for a problem with the request object as a whole
 * rather than with one property.
 */
export const ROOT_FIELD = "_root";

export type AuthUser = {
  /** 24-character hex MongoDB ObjectId. Always a string, never a number. */
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  /** Uppercase ISO 3166-1 alpha-2. */
  country: string;
  gender: Gender;
  /** Colour scheme saved on the account. Missing on responses from older servers. */
  themePreference?: ThemePreference;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
};

/** `system` follows the device; `light` and `dark` override it. */
export type ThemePreference = "system" | "light" | "dark";

export type AuthResult = {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  /** Access token lifetime in seconds. Server configuration; never hardcode. */
  expiresIn: number;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
};

export type AuthErrorDetail = {
  field: string;
  code: AuthFieldErrorCode | string;
  message: string;
};

export type LoginPayload = {
  /** A username or an email, in a single field. Sent verbatim, never normalised. */
  identifier: string;
  password: string;
};

export type RegisterPayload = {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  country: string;
  gender: Gender;
  password: string;
};

export type AuthStatus = "initialising" | "authenticated" | "unauthenticated";

/**
 * Partial update. `id` and `password` are never editable here; password has its own endpoint
 * because it requires the current password. Identity fields reuse the registration rules.
 */
export type UpdateProfilePayload = {
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  country?: string;
  gender?: Gender;
  themePreference?: ThemePreference;
};

/** A one-time credential issued by the website and redeemed inside Telegram. */
export type TelegramPairingCode = {
  /** The base64url deep-link payload. Display/copy only; never logged. */
  token: string;
  /** Ready-to-open Telegram link, or null when the bot username is not configured. */
  deepLink: string | null;
  /** Lifetime of the credential, in seconds. */
  expiresIn: number;
  botUsername: string | null;
};

export type TelegramLink = {
  telegramUserId: string;
  telegramUsername: string | null;
  linkedAt: string;
  lastSeenAt: string;
  /** Null while the link is active; set once disconnected. */
  revokedAt: string | null;
};

export type TelegramLinksResult = {
  links: TelegramLink[];
};
