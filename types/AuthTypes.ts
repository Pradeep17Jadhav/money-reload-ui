import type {
  AuthenticationResponseJSON,
  PublicKeyCredentialCreationOptionsJSON,
  PublicKeyCredentialRequestOptionsJSON,
} from "@simplewebauthn/browser";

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
  BUDGET_NOT_FOUND = "budget_not_found",
  NET_WORTH_ITEM_NOT_FOUND = "net_worth_item_not_found",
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
  SECOND_FACTOR_REQUIRED = "second_factor_required",
  SECOND_FACTOR_EXPIRED = "second_factor_expired",
  SECOND_FACTOR_LAST = "second_factor_last",
  PASSKEY_FAILED = "passkey_failed",
  SIGN_IN_METHOD_NOT_FOUND = "sign_in_method_not_found",
  TOO_MANY_PASSKEYS = "too_many_passkeys",
  AUTHENTICATOR_CODE_INVALID = "authenticator_code_invalid",
  AUTHENTICATOR_LOCKED = "authenticator_locked",
  PASSWORD_RESET_FAILED = "password_reset_failed",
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

export type SecondFactorMethod = "passkey" | "authenticator" | "recovery_code";

/** One step towards signing in or changing something. Its `ticket` goes back with the answer. */
type Ticket = {
  ticket: string;
  /** Lifetime of the ticket, in seconds. */
  expiresIn: number;
};

/** Asks for a passkey: to sign in, to set a new password, or to approve one change. */
export type PasskeyPrompt = Ticket & { passkeyOptions: PublicKeyCredentialRequestOptionsJSON };

/** What the account has. The ticket is for the two codes: a passkey signs in without it. */
export type VerifyPrompt = Ticket & { methods: SecondFactorMethod[] };

export type PasskeyCreatePrompt = Ticket & {
  passkeyOptions: PublicKeyCredentialCreationOptionsJSON;
};

export type AuthenticatorSetup = {
  /** The key as an authenticator app takes it when it is typed in. */
  secret: string;
  /** The same key as a link, which is also what the QR code holds. */
  uri: string;
};

export type AuthenticatorPrompt = Ticket & { authenticator: AuthenticatorSetup };

/** The first method of an account: a passkey or an authenticator app, whichever is chosen. */
export type EnrolPrompt = { passkey: PasskeyCreatePrompt; app: AuthenticatorPrompt };

/** The answer to a right password when a second step is still missing. It holds no tokens. */
export type SecondFactorStep =
  | ({ secondFactorStep: "verify" } & VerifyPrompt)
  | ({ secondFactorStep: "enrol" } & EnrolPrompt);

export type PasskeyAnswer = {
  ticket: string;
  response: AuthenticationResponseJSON;
};

/** Signed in by setting up the account's first method. */
export type NewMethodResult = AuthResult & { recoveryCodes: string[] };

export type Passkey = {
  id: string;
  name: string;
  /** The host it was made on, and the only one it works on. */
  site: string;
  /** Synced by a password manager, so losing one device does not lose it. */
  isBackedUp: boolean;
  /** False for one made on localhost, which does not protect the account on the live site. */
  isCounted: boolean;
  createdAt: string;
  lastUsedAt: string | null;
};

export type AuthenticatorApp = {
  createdAt: string;
  lastUsedAt: string | null;
};

export type SignInSecurity = {
  passkeys: Passkey[];
  authenticator: AuthenticatorApp | null;
  recoveryCodesLeft: number;
};

/** The change a passkey is asked for. The answer approves only that one. */
export type CheckPurpose =
  | "change_password"
  | "add_method"
  | "remove_method"
  | "renew_recovery_codes";

/**
 * What approves a change to the methods: a passkey, or the password with a code. The password alone
 * is enough only for the first method of an account.
 */
export type ChangeApproval =
  | { passkey: PasskeyAnswer }
  | { password: string; authenticatorCode?: string; recoveryCode?: string };

export type PasswordChangeProof =
  | { passkey: PasskeyAnswer }
  | { currentPassword: string; authenticatorCode: string };

/** What sets a forgotten password: a passkey, or both kinds of code. */
export type PasswordResetProof =
  | { passkey: PasskeyAnswer }
  | { identifier: string; authenticatorCode: string; recoveryCode: string };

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
