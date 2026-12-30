"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AuthErrorCode } from "@/types/AuthTypes";
import type {
  AuthResult,
  AuthStatus,
  AuthUser,
  LoginPayload,
  RegisterPayload,
  SecondFactorStep,
  TelegramLinksResult,
  TelegramPairingCode,
} from "@/types/AuthTypes";
import {
  clearSession,
  createTelegramPairingCode,
  disconnectTelegram,
  fetchCurrentUser,
  getAccessTokenExpiry,
  getStoredTokens,
  getStoredUser,
  isApiError,
  isSecondFactorStep,
  isRenewable,
  isSessionOver,
  listTelegramLinks,
  login,
  logout,
  persistTokens,
  refreshSession,
  register,
} from "@/services/auth";
import { ApiError, authRequest } from "@/services/apiClient";
import { AUTH_STORAGE_KEY } from "@/services/auth/tokenStorage";
import { getSessionRestoreMessage } from "@/helpers/apiErrors";
import { setCacheOwner } from "@/helpers/localCache";
import { PATHS, showsAppFrame } from "@/constants/path";

/** Whether the stored access token has run out, so that sending it can only be refused. */
const hasLapsed = (): boolean => {
  const expiresAt = getAccessTokenExpiry();
  return expiresAt !== null && expiresAt <= Date.now();
};

/** Renew a little before the access token actually lapses. */
const REFRESH_SKEW_MS = 60_000;
const REFRESH_JITTER_MS = 20_000;

/** Waits between attempts while the server cannot answer. The last one repeats. */
const RETRY_DELAYS_MS = [1_000, 2_000, 5_000, 10_000, 30_000];

const retryDelay = (attempt: number): number =>
  RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)];

/**
 * Reads the user behind the stored session, renewing the access token when it is refused. One that
 * has already lapsed is renewed straight away: asking `/auth/me` first would only add a wait.
 */
const loadUser = async (): Promise<AuthUser> => {
  const usedToken = getStoredTokens()?.accessToken;
  if (hasLapsed()) {
    return (await refreshSession(usedToken)).user;
  }

  try {
    return await fetchCurrentUser();
  } catch (error) {
    if (!isRenewable(error)) {
      throw error;
    }
    return (await refreshSession(usedToken)).user;
  }
};

type AuthState = {
  status: AuthStatus;
  user: AuthUser | null;
  /** Explains an unexpected sign-out. Null when there was never a session. */
  sessionRestoreMessage: string | null;
  /**
   * When the current token pair was issued. Changes on every refresh so the
   * next refresh can be scheduled from the new expiry.
   */
  sessionAt: number;
  /** A stored session is waiting for the server to answer. */
  isReconnecting: boolean;
  /**
   * False while a remembered session is shown before the server has confirmed it. The restore
   * that is under way renews it if needed, so no refresh is scheduled until then.
   */
  isConfirmed: boolean;
};

const INITIAL_STATE: AuthState = {
  status: "initialising",
  user: null,
  sessionRestoreMessage: null,
  sessionAt: 0,
  isReconnecting: false,
  isConfirmed: false,
};

type AuthContextValue = {
  status: AuthStatus;
  user: AuthUser | null;
  isSignedIn: boolean;
  sessionRestoreMessage: string | null;
  /** True while a stored session cannot be checked because the server does not answer. */
  isReconnecting: boolean;
  /** Rejects with an `ApiError`, which the caller maps to user-facing copy. */
  signIn: (payload: LoginPayload) => Promise<AuthResult | SecondFactorStep>;
  /** Opens the session that the second step of `signIn` or `signUp` ended with. */
  completeSignIn: (result: AuthResult) => void;
  signUp: (payload: RegisterPayload) => Promise<AuthResult | SecondFactorStep>;
  signOut: () => Promise<void>;
  /** Re-reads `/auth/me` after a profile edit so the toolbar and dialog show the new identity. */
  refreshUser: () => Promise<void>;
  /**
   * Performs an authenticated API call: attaches the access token, renews it
   * once if it has expired, and ends the session when the server says the
   * session is gone. Injected into the service layer rather than imported by
   * it, so services stay free of React.
   */
  authorisedRequest: <TData>(
    path: string,
    options?: { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown }
  ) => Promise<TData>;
  /** Issue a one-time Telegram deep-link credential for the signed-in user. */
  createTelegramPairing: () => Promise<TelegramPairingCode>;
  /** List this user's Telegram identities, including disconnected ones. */
  getTelegramLinks: () => Promise<TelegramLinksResult>;
  /** Revoke one Telegram identity owned by this user. */
  disconnectTelegramLink: (telegramUserId: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AuthState>(INITIAL_STATE);
  const router = useRouter();
  const pathname = usePathname();
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryCountRef = useRef(0);
  /** Lets the recursive retry call the latest callback without reading it before it exists. */
  const refreshNowRef = useRef<() => Promise<void>>(async () => {});
  // Read through a ref so `signOutLocally` keeps a stable identity. When it depended on
  // `pathname` directly, every navigation gave it (and `refreshNow`) a new identity, which
  // re-ran the session-restore effect and refetched `/auth/me` on every route change.
  const pathnameRef = useRef(pathname);
  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const clearRefreshTimer = useCallback(() => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
  }, []);

  const signOutLocally = useCallback((message: string | null = null) => {
    clearRefreshTimer();
    retryCountRef.current = 0;
    clearSession();
    setCacheOwner(null);
    // Several requests can report the same ended session; the explanation outlives the others.
    setState((previous) => ({
      ...INITIAL_STATE,
      status: "unauthenticated",
      sessionRestoreMessage:
        message ??
        (previous.status === "unauthenticated" ? previous.sessionRestoreMessage : null),
    }));
    // The sign-in screens are the ones without the frame, and they are for signed-out people.
    if (showsAppFrame(pathnameRef.current)) {
      router.replace(PATHS.LOGIN);
    }
  }, [clearRefreshTimer, router]);

  const adoptSession = useCallback((user: AuthUser, isConfirmed = true) => {
    // Before the state change, so the pages it mounts read this user's data and no one else's.
    setCacheOwner(user.id);
    retryCountRef.current = 0;
    setState({
      status: "authenticated",
      user,
      sessionRestoreMessage: null,
      sessionAt: Date.now(),
      isReconnecting: false,
      isConfirmed,
    });
  }, []);

  const refreshNow = useCallback(async () => {
    try {
      const result = await refreshSession();
      adoptSession(result.user);
    } catch (error) {
      // Only a refusal ends the session. Offline, rate limited or a server that is down is
      // retried for as long as the page is open.
      if (!isSessionOver(error)) {
        refreshTimerRef.current = setTimeout(() => {
          void refreshNowRef.current();
        }, retryDelay(retryCountRef.current));
        retryCountRef.current += 1;
        return;
      }

      signOutLocally();
    }
  }, [adoptSession, signOutLocally]);
  useEffect(() => {
    refreshNowRef.current = refreshNow;
  }, [refreshNow]);

  // Restore a session stored by a previous visit. Nothing is sent when there is
  // nothing stored, so an anonymous visitor makes no request at all.
  //
  // The user kept with the tokens is shown at once and confirmed in the background, so a returning
  // visitor does not wait for the server. Every request still carries the token, and a session the
  // server refuses is ended as soon as it says so.
  useEffect(() => {
    if (!getStoredTokens()) {
      setCacheOwner(null);
      setState({ ...INITIAL_STATE, status: "unauthenticated" });
      return;
    }

    const remembered = getStoredUser();
    if (remembered) {
      adoptSession(remembered, false);
    }

    let cancelled = false;
    let attempt = 0;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;

    const restore = async () => {
      if (retryTimer) {
        clearTimeout(retryTimer);
        retryTimer = null;
      }

      try {
        const user = await loadUser();
        if (!cancelled) {
          adoptSession(user);
        }
      } catch (error) {
        if (cancelled) {
          return;
        }

        if (isSessionOver(error)) {
          signOutLocally(getSessionRestoreMessage(error));
          return;
        }

        // The server could not say. The stored login may still be good, so keep it and ask again.
        setState((previous) =>
          previous.status === "initialising" ? { ...previous, isReconnecting: true } : previous
        );
        retryTimer = setTimeout(() => void restore(), retryDelay(attempt));
        attempt += 1;
      }
    };

    const handleOnline = () => {
      if (retryTimer) {
        void restore();
      }
    };

    void restore();
    window.addEventListener("online", handleOnline);

    return () => {
      cancelled = true;
      if (retryTimer) {
        clearTimeout(retryTimer);
      }
      window.removeEventListener("online", handleOnline);
    };
  }, [adoptSession, signOutLocally]);

  // Keep tabs in step: signing out in one tab signs out the others.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== AUTH_STORAGE_KEY) {
        return;
      }

      if (!getStoredTokens()) {
        signOutLocally();
        return;
      }

      void loadUser()
        .then(adoptSession)
        .catch((error: unknown) => {
          if (isSessionOver(error)) {
            signOutLocally();
          }
        });
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [adoptSession, signOutLocally]);

  // Schedule the next refresh from the current token pair's own expiry.
  useEffect(() => {
    if (state.status !== "authenticated" || !state.isConfirmed) {
      clearRefreshTimer();
      return;
    }

    const expiresAt = getAccessTokenExpiry();
    if (expiresAt === null) {
      return;
    }

    // Every open tab reads the same stored expiry, so without jitter all tabs would fire their
    // refresh in the same instant with the same refresh token. The server treats the second
    // presentation of a rotated token as theft and revokes every session, signing the person
    // out everywhere. A random spread lets the first tab rotate; the others see the new tokens
    // through the storage event (which re-schedules them) or skip below.
    const jitter = Math.floor(Math.random() * REFRESH_JITTER_MS);
    refreshTimerRef.current = setTimeout(() => {
      const latestExpiry = getAccessTokenExpiry();
      if (latestExpiry !== null && latestExpiry > expiresAt) {
        // Another tab already rotated the session; adopt its expiry instead of rotating again.
        setState((previous) => ({ ...previous, sessionAt: Date.now() }));
        return;
      }
      void refreshNow();
    }, Math.max(0, expiresAt - Date.now() - REFRESH_SKEW_MS - jitter));

    return clearRefreshTimer;
  }, [state.status, state.isConfirmed, state.sessionAt, clearRefreshTimer, refreshNow]);

  useEffect(() => clearRefreshTimer, [clearRefreshTimer]);

  const signIn = useCallback(async (payload: LoginPayload) => {
    const result = await login(payload);
    if (!isSecondFactorStep(result)) {
      adoptSession(result.user);
    }
    return result;
  }, [adoptSession]);

  const completeSignIn = useCallback(({ user, accessToken, refreshToken, expiresIn }: AuthResult) => {
    persistTokens({ user, accessToken, refreshToken, expiresIn });
    adoptSession(user);
  }, [adoptSession]);

  const signUp = useCallback(async (payload: RegisterPayload) => {
    const result = await register(payload);
    if (!isSecondFactorStep(result)) {
      adoptSession(result.user);
    }
    return result;
  }, [adoptSession]);

  const signOut = useCallback(async () => {
    // `logout()` reads the stored access token synchronously before its first await, so it must
    // start *before* `signOutLocally()` wipes storage. In the old order the token was already
    // gone, the server call was skipped, and the server-side session stayed alive.
    const pending = logout();
    signOutLocally();
    await pending;
  }, [signOutLocally]);

  const refreshUser = useCallback(async () => {
    adoptSession(await loadUser());
  }, [adoptSession]);

  /** Exchanges a refused or lapsed access token for a new one. Ends the session if that is refused. */
  const renewToken = useCallback(
    async (staleToken: string): Promise<string> => {
      try {
        const renewed = await refreshSession(staleToken);
        adoptSession(renewed.user);
        return renewed.accessToken;
      } catch (error) {
        // A renewal that fails without ending the session leaves it alone: the user is offline,
        // or the server is.
        if (isSessionOver(error)) {
          signOutLocally();
        }
        throw error;
      }
    },
    [adoptSession, signOutLocally]
  );

  const authorisedRequest = useCallback(
    async <TData,>(
      path: string,
      options?: { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown }
    ): Promise<TData> => {
      const tokens = getStoredTokens();

      if (!tokens) {
        signOutLocally();
        throw new ApiError({
          code: AuthErrorCode.TOKEN_MISSING,
          message: "There is no stored session.",
        });
      }

      const attempt = async (token: string, retriesLeft: number): Promise<TData> => {
        try {
          return await authRequest<TData>(path, { ...options, token });
        } catch (error) {
          if (
            isApiError(error) &&
            error.code === AuthErrorCode.DATABASE_UNAVAILABLE &&
            retriesLeft > 0
          ) {
            await new Promise((resolve) => setTimeout(resolve, 750));
            return attempt(token, retriesLeft - 1);
          }

          if (!isApiError(error)) {
            throw error;
          }

          // A refused access token is renewable: exchange the refresh token once and replay the
          // original request exactly once.
          if (isRenewable(error)) {
            return authRequest<TData>(path, { ...options, token: await renewToken(token) });
          }

          if (isSessionOver(error)) {
            signOutLocally();
          }

          throw error;
        }
      };

      const token = hasLapsed() ? await renewToken(tokens.accessToken) : tokens.accessToken;
      return attempt(token, 2);
    },
    [renewToken, signOutLocally]
  );

  // Telegram pairing uses the same authenticated transport as every other
  // feature. No Telegram-specific token handling belongs in the UI.
  const createTelegramPairing = useCallback(
    async () => createTelegramPairingCode(authorisedRequest),
    [authorisedRequest]
  );

  const getTelegramLinks = useCallback(
    async () => listTelegramLinks(authorisedRequest),
    [authorisedRequest]
  );

  const disconnectTelegramLink = useCallback(
    async (telegramUserId: string) => disconnectTelegram(authorisedRequest, telegramUserId),
    [authorisedRequest]
  );

  const contextValue = useMemo(
    () => ({
      status: state.status,
      user: state.user,
      isSignedIn: state.status === "authenticated",
      sessionRestoreMessage: state.sessionRestoreMessage,
      isReconnecting: state.isReconnecting,
      signIn,
      completeSignIn,
      signUp,
      signOut,
      refreshUser,
      authorisedRequest,
      createTelegramPairing,
      getTelegramLinks,
      disconnectTelegramLink,
    }),
    [
      state.status,
      state.user,
      state.sessionRestoreMessage,
      state.isReconnecting,
      signIn,
      completeSignIn,
      signUp,
      signOut,
      refreshUser,
      authorisedRequest,
      createTelegramPairing,
      getTelegramLinks,
      disconnectTelegramLink,
    ]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }

  return context;
};