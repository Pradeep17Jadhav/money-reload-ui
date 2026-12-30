import { AuthErrorCode } from "@/types/AuthTypes";
import type { AuthResult, AuthTokens, AuthUser, LoginPayload, RegisterPayload, SecondFactorStep, UpdateProfilePayload } from "@/types/AuthTypes";
import { ApiError, authRequest, isApiError } from "@/services/apiClient";
import { clearStoredSession, getStoredSession, rememberUser, saveStoredSession } from "./tokenStorage";
import type { StoredSession } from "./tokenStorage";

/**
 * Persists a fresh token pair. Called on every successful register, login and
 * refresh so that a rotated refresh token is stored the instant it arrives and
 * the previous one is never presented again.
 */
export const persistTokens = ({ user, accessToken, refreshToken, expiresIn }: AuthResult): void => {
  saveStoredSession({
    accessToken,
    refreshToken,
    expiresIn,
    expiresAt: Date.now() + expiresIn * 1000,
    user,
  });
};

/** Creates the account, and then answers like `login`: with a session, or with a missing step. */
export const register = async (
  payload: RegisterPayload
): Promise<AuthResult | SecondFactorStep> => {
  try {
    // Fields are sent exactly as typed. The server owns trimming and lowercasing,
    // and normalising here would make a transport problem indistinguishable from
    // a normalisation one.
    const result = await authRequest<AuthResult | SecondFactorStep>("/auth/register", {
      method: "POST",
      body: payload,
    });

    if (!isSecondFactorStep(result)) {
      persistTokens(result);
    }
    return result;
  } catch (error) {
    throw toApiError(error);
  }
};

export const isSecondFactorStep = (result: AuthResult | SecondFactorStep): result is SecondFactorStep =>
  "secondFactorStep" in result;

/** Signs in, or answers with the step that is still missing. Nothing is stored until then. */
export const login = async (payload: LoginPayload): Promise<AuthResult | SecondFactorStep> => {
  try {
    const result = await authRequest<AuthResult | SecondFactorStep>("/auth/login", {
      method: "POST",
      body: payload,
    });

    if (!isSecondFactorStep(result)) {
      persistTokens(result);
    }
    return result;
  } catch (error) {
    throw toApiError(error);
  }
};

/**
 * Rejections that mean the session itself is over. Everything else (offline, rate limited, the
 * server or its database briefly down) says nothing about the session, so the stored tokens stay
 * and the login lasts its full 30 days.
 */
const SESSION_OVER_CODES = new Set<AuthErrorCode>([
  AuthErrorCode.TOKEN_MISSING,
  AuthErrorCode.TOKEN_INVALID,
  AuthErrorCode.TOKEN_EXPIRED,
  AuthErrorCode.SESSION_REVOKED,
  AuthErrorCode.USER_NOT_FOUND,
]);

/** Whether a failed renewal ended the session, rather than just failing this time. */
export const isSessionOver = (error: unknown): boolean =>
  isApiError(error) && SESSION_OVER_CODES.has(error.code);

/**
 * Rejections of an access token that a renewal may fix. `session_revoked` is one of them because
 * a renewal in another tab retires the token this tab was still using.
 */
const RENEWABLE_CODES = new Set<AuthErrorCode>([
  AuthErrorCode.TOKEN_EXPIRED,
  AuthErrorCode.TOKEN_INVALID,
  AuthErrorCode.SESSION_REVOKED,
]);

export const isRenewable = (error: unknown): boolean =>
  isApiError(error) && RENEWABLE_CODES.has(error.code);

const REFRESH_LOCK = "moneyreload.auth.refresh";

/** One tab at a time. Browsers without Web Locks rely on the server's short grace window. */
const withRefreshLock = async <T,>(task: () => Promise<T>): Promise<T> => {
  if (typeof navigator === "undefined" || !navigator.locks) {
    return task();
  }
  // Awaited here, because the DOM types do not unwrap what the callback returns.
  return await navigator.locks.request(REFRESH_LOCK, task);
};

/** Uses the tokens another tab has just stored. Null when they turn out not to work. */
const adoptStoredSession = async (stored: StoredSession): Promise<AuthResult | null> => {
  try {
    const { user } = await authRequest<{ user: AuthUser }>("/auth/me", {
      token: stored.accessToken,
    });
    return {
      user,
      accessToken: stored.accessToken,
      refreshToken: stored.refreshToken,
      expiresIn: stored.expiresIn,
    };
  } catch (error) {
    if (isRenewable(error)) {
      return null;
    }
    throw error;
  }
};

const exchangeRefreshToken = async (staleAccessToken: string | undefined): Promise<AuthResult> => {
  const stored = getStoredSession();
  if (!stored) {
    throw new ApiError({
      code: AuthErrorCode.TOKEN_MISSING,
      message: "There is no stored session to refresh.",
    });
  }

  try {
    if (stored.accessToken !== staleAccessToken && stored.expiresAt > Date.now()) {
      const adopted = await adoptStoredSession(stored);
      if (adopted) {
        return adopted;
      }
    }

    const result = await authRequest<AuthResult>("/auth/refresh", {
      method: "POST",
      body: { refreshToken: stored.refreshToken },
    });

    if (!getStoredSession()) {
      // Signed out while the renewal was on its way. Storing the new pair would sign the person
      // back in, so end the session it belongs to instead.
      await authRequest<void>("/auth/logout", {
        method: "POST",
        token: result.accessToken,
      }).catch(() => undefined);
      throw new ApiError({
        code: AuthErrorCode.TOKEN_MISSING,
        message: "The session was signed out while it was being refreshed.",
      });
    }

    // Refresh rotates: store the new pair, never the consumed one.
    persistTokens(result);
    return result;
  } catch (error) {
    const apiError = toApiError(error);

    // Only when it is still the token that was refused: another tab may have signed in since.
    if (
      isSessionOver(apiError) &&
      getStoredSession()?.refreshToken === stored.refreshToken
    ) {
      clearStoredSession();
    }

    throw apiError;
  }
};

/**
 * Only one refresh may be in flight at any moment, in this tab and across tabs. Concurrent
 * refreshes present the same token twice, which the server can take for reuse and answer by
 * revoking every session the user holds.
 */
let inFlightRefresh: Promise<AuthResult> | null = null;

/**
 * Renews the session. `staleAccessToken` is the token that was refused; when storage already
 * holds a different one, another tab has renewed and its tokens are used as they are.
 */
export const refreshSession = (
  staleAccessToken: string | undefined = getStoredSession()?.accessToken
): Promise<AuthResult> => {
  if (inFlightRefresh) {
    return inFlightRefresh;
  }

  inFlightRefresh = withRefreshLock(() => exchangeRefreshToken(staleAccessToken)).finally(() => {
    // Released once settled, so the next genuine refresh can start.
    inFlightRefresh = null;
  });

  return inFlightRefresh;
};

/**
 * Revokes the server session, then clears local state unconditionally. The
 * endpoint is idempotent, so 204 is the only success signal and every error is
 * swallowed: signing out must always leave the browser signed out.
 */
export const logout = async (): Promise<void> => {
  const stored = getStoredSession();

  try {
    if (stored) {
      await authRequest<void>("/auth/logout", {
        method: "POST",
        token: stored.accessToken,
      });
    }
  } catch {
    // Deliberately ignored, including 401 session_revoked.
  } finally {
    clearStoredSession();
  }
};

/**
 * Confirms the stored access token is still good and rehydrates the user.
 *
 * A rejection never clears storage here. The refresh token behind a refused access token may
 * still be good, so the caller renews first and `refreshSession` clears what is really over.
 */
export const fetchCurrentUser = async (): Promise<AuthUser> => {
  const stored = getStoredSession();
  if (!stored) {
    throw new ApiError({
      code: AuthErrorCode.TOKEN_MISSING,
      message: "There is no stored session.",
    });
  }

  try {
    // `/auth/me` nests the user one level deeper than the other endpoints.
    const { user } = await authRequest<{ user: AuthUser }>("/auth/me", {
      token: stored.accessToken,
    });

    rememberUser(user, stored.accessToken);
    return user;
  } catch (error) {
    throw toApiError(error);
  }
};

/**
 * Partial profile update. Returns the full updated user, and `username`, `email`
 * and `id` are deliberately absent from the payload type because the endpoint
 * rejects them.
 */
export const updateCurrentUser = async (
  payload: UpdateProfilePayload
): Promise<AuthUser> => {
  const { user } = await authRequest<{ user: AuthUser }>("/auth/me", {
    method: "PATCH",
    body: payload,
    token: getStoredTokens()?.accessToken,
  });

  return user;
};

export const getStoredTokens = (): AuthTokens | null => {
  const stored = getStoredSession();
  if (!stored) {
    return null;
  }

  return {
    accessToken: stored.accessToken,
    refreshToken: stored.refreshToken,
    expiresIn: stored.expiresIn,
  };
};

/**
 * The epoch at which the stored access token expires, used to schedule the
 * refresh. Null when there is nothing stored.
 */
export const getAccessTokenExpiry = (): number | null => getStoredSession()?.expiresAt ?? null;

export const clearSession = (): void => {
  clearStoredSession();
};

const toApiError = (error: unknown): ApiError => {
  if (isApiError(error)) {
    return error;
  }

  return new ApiError({
    code: AuthErrorCode.NETWORK_ERROR,
    message: error instanceof Error ? error.message : "The request could not be completed.",
  });
};

export { ApiError, isApiError };