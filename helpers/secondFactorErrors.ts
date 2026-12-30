import { getAuthErrorBanner, getRateLimitMessage } from "@/helpers/apiErrors";
import { isApiError } from "@/services/apiClient";
import { AuthErrorCode } from "@/types/AuthTypes";

export const PASSKEY_ELSEWHERE_MESSAGE =
  "None of your passkeys works on this address. Open the site at the address where you made one.";

/** What the browser reports when its own passkey prompt fails, by the name of the error. */
const COPY_BY_ERROR_NAME: Record<string, string> = {
  NotAllowedError: "The passkey prompt was closed or timed out. Try again when you are ready.",
  AbortError: "The passkey prompt was closed. Try again when you are ready.",
  InvalidStateError: "This device already has a passkey for your account.",
  NotSupportedError:
    "This browser cannot use passkeys. Try another browser, or a phone with a screen lock.",
  ConstraintError:
    "This device cannot check your fingerprint, face or PIN. Set up a screen lock, or use another device.",
  SecurityError: PASSKEY_ELSEWHERE_MESSAGE,
};

/** What to tell someone whose passkey or code failed, in the browser or on the server. */
export const getSecondFactorErrorMessage = (error: unknown): string | null => {
  if (!isApiError(error) && error instanceof Error && COPY_BY_ERROR_NAME[error.name]) {
    return COPY_BY_ERROR_NAME[error.name];
  }
  return getRateLimitMessage(error) ?? getAuthErrorBanner(error);
};

/** After one of these the server has forgotten the ticket, so the step before it starts again. */
export const isTicketSpent = (error: unknown): boolean =>
  isApiError(error) &&
  (error.code === AuthErrorCode.PASSKEY_FAILED ||
    error.code === AuthErrorCode.SECOND_FACTOR_EXPIRED);
