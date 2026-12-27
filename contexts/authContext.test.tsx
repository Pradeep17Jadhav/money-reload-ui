import { act, renderHook } from "@testing-library/react";
import { AuthProvider, useAuth } from "@/contexts/authContext";
import { fetchCurrentUser, refreshSession } from "@/services/auth";
import { authRequest } from "@/services/apiClient";
import {
  AUTH_STORAGE_KEY,
  clearStoredSession,
  saveStoredSession,
} from "@/services/auth/tokenStorage";
import {
  createApiError,
  createAuthResult,
  createAuthUser,
  createDeferred,
} from "@/tests/factories/authFactories";
import { getCached, setCached } from "@/helpers/localCache";
import { AuthErrorCode } from "@/types/AuthTypes";
import type { AuthResult, AuthUser } from "@/types/AuthTypes";

jest.mock("next/navigation", () => {
  // A stable object, like the real App Router instance.
  const router = { replace: jest.fn(), push: jest.fn() };
  return { useRouter: () => router, usePathname: () => "/expenses" };
});

jest.mock("@/services/auth", () => {
  const actual = jest.requireActual<typeof import("@/services/auth")>("@/services/auth");

  return {
    ...actual,
    fetchCurrentUser: jest.fn(),
    // Keep the real single-flight refresh: only the transport is replaced below,
    // so the concurrency guarantee being characterised is the shipped one.
    refreshSession: jest.fn(actual.refreshSession),
  };
});

jest.mock("@/services/apiClient", () => {
  const actual = jest.requireActual<typeof import("@/services/apiClient")>(
    "@/services/apiClient"
  );

  return { ...actual, authRequest: jest.fn() };
});

const realRefreshSession = jest.requireActual<typeof import("@/services/auth")>(
  "@/services/auth"
).refreshSession;

const mockFetchCurrentUser = fetchCurrentUser as jest.Mock;
const mockRefreshSession = refreshSession as jest.Mock;
const mockAuthRequest = authRequest as jest.Mock;

/** Seed the real storage module the provider reads, without a network call. */
const seedSession = (
  overrides: Partial<{ accessToken: string; refreshToken: string; expiresAt: number; user: AuthUser }> = {}
) => {
  saveStoredSession({
    accessToken: overrides.accessToken ?? "access-token-1",
    refreshToken: overrides.refreshToken ?? "refresh-token-1",
    expiresIn: 900,
    expiresAt: overrides.expiresAt ?? Date.now() + 900_000,
    user: overrides.user,
  });
};

const renderAuth = () => renderHook(() => useAuth(), { wrapper: AuthProvider });

/** Flush the promise chain behind restore/adopt without advancing fake timers. */
const flush = async () => {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
};

describe("auth state machine", () => {
  beforeEach(() => {
    clearStoredSession();
    jest.resetAllMocks();
    mockRefreshSession.mockImplementation(realRefreshSession);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("drops cached account data on sign-out and when someone else signs in", async () => {
    mockFetchCurrentUser.mockResolvedValueOnce(createAuthUser({ id: "user-a" }));
    seedSession();
    const { result } = renderAuth();
    await flush();
    expect(result.current.status).toBe("authenticated");
    setCached("loans", ["a"]);
    expect(getCached("loans")).toEqual(["a"]);

    // Another tab signs in as someone else.
    mockFetchCurrentUser.mockResolvedValueOnce(createAuthUser({ id: "user-b" }));
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: AUTH_STORAGE_KEY }));
    });
    await flush();
    expect(result.current.user?.id).toBe("user-b");
    expect(getCached("loans")).toBeNull();

    setCached("loans", ["b"]);
    await act(async () => result.current.signOut());
    expect(getCached("loans")).toBeNull();
    expect(Object.keys(localStorage).filter((key) => key.includes(".cache."))).toEqual([]);
  });

  it("syncs cross-tab sign-out and a new session only on the auth storage key", async () => {
    const otherTabUser = createAuthUser({ username: "from-other-tab" });
    mockFetchCurrentUser.mockResolvedValue(otherTabUser);

    const { result } = renderAuth();
    expect(result.current.status).toBe("unauthenticated");

    // A clear in another tab: no tokens left, so no request and no session.
    await act(async () => {
      window.dispatchEvent(new StorageEvent("storage", { key: AUTH_STORAGE_KEY }));
    });
    expect(result.current.status).toBe("unauthenticated");
    expect(mockFetchCurrentUser).not.toHaveBeenCalled();

    // A sign-in in another tab: adopt the user behind the newly stored tokens.
    seedSession({ accessToken: "access-token-2" });
    await act(async () => {
      window.dispatchEvent(new StorageEvent("storage", { key: AUTH_STORAGE_KEY }));
    });
    expect(mockFetchCurrentUser).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("authenticated");
    expect(result.current.user).toEqual(otherTabUser);

    await act(async () => {
      window.dispatchEvent(new StorageEvent("storage", { key: "unrelated-key" }));
    });
    expect(mockFetchCurrentUser).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("authenticated");
  });

  it("replays an authorised request exactly once on token_expired, with the rotated token", async () => {
    seedSession();
    const user = createAuthUser();
    const renewedUser = createAuthUser({ username: "renewed" });
    mockFetchCurrentUser.mockResolvedValue(user);
    mockAuthRequest
      .mockRejectedValueOnce(createApiError(AuthErrorCode.TOKEN_EXPIRED))
      .mockResolvedValueOnce({ value: 42 });

    const { result } = renderAuth();
    await flush();
    expect(result.current.status).toBe("authenticated");

    mockRefreshSession.mockImplementationOnce(async () => {
      seedSession({ accessToken: "access-token-2", refreshToken: "refresh-token-2" });
      return createAuthResult({
        user: renewedUser,
        accessToken: "access-token-2",
        refreshToken: "refresh-token-2",
      });
    });

    let data: { value: number } | undefined;
    await act(async () => {
      data = await result.current.authorisedRequest<{ value: number }>("/loans", {
        method: "PATCH",
        body: { amount: 1000 },
      });
    });

    expect(mockRefreshSession).toHaveBeenCalledTimes(1);
    // fetchCurrentUser is mocked, so these are the two attempts at the original
    // request: the first with the stored token, the replay with the rotated one.
    expect(mockAuthRequest).toHaveBeenCalledTimes(2);
    expect(mockAuthRequest).toHaveBeenNthCalledWith(1, "/loans", {
      method: "PATCH",
      body: { amount: 1000 },
      token: "access-token-1",
    });
    expect(mockAuthRequest).toHaveBeenNthCalledWith(2, "/loans", {
      method: "PATCH",
      body: { amount: 1000 },
      token: "access-token-2",
    });
    expect(data).toEqual({ value: 42 });
    expect(result.current.user).toEqual(renewedUser);
  });

  it("keeps a stored login while the server is down, and restores it once it answers", async () => {
    jest.useFakeTimers();
    seedSession();
    const user = createAuthUser();
    mockFetchCurrentUser
      .mockRejectedValueOnce(createApiError(AuthErrorCode.DATABASE_UNAVAILABLE))
      .mockRejectedValueOnce(createApiError(AuthErrorCode.NETWORK_ERROR))
      .mockResolvedValue(user);

    const { result } = renderAuth();
    await flush();
    expect(result.current.status).toBe("initialising");
    expect(result.current.isReconnecting).toBe(true);

    await act(async () => {
      await jest.advanceTimersByTimeAsync(3_000);
    });
    expect(result.current.status).toBe("authenticated");
    expect(result.current.isReconnecting).toBe(false);
    expect(result.current.user).toEqual(user);
  });

  it("opens a remembered login at once, and keeps it while the server cannot confirm it", async () => {
    jest.useFakeTimers();
    const user = createAuthUser();
    const fresh = createAuthUser({ firstName: "Renamed" });
    seedSession({ user });
    mockFetchCurrentUser
      .mockRejectedValueOnce(createApiError(AuthErrorCode.NETWORK_ERROR))
      .mockResolvedValueOnce(fresh);

    const { result } = renderAuth();
    expect(result.current.status).toBe("authenticated");
    expect(result.current.user).toEqual(user);

    await flush();
    expect(result.current.status).toBe("authenticated");
    await act(async () => {
      await jest.advanceTimersByTimeAsync(1_000);
    });
    expect(result.current.user).toEqual(fresh);
  });

  it("ends a remembered login the server refuses, and keeps the reason", async () => {
    seedSession({ user: createAuthUser(), expiresAt: Date.now() - 1 });
    mockAuthRequest.mockRejectedValue(createApiError(AuthErrorCode.SESSION_REVOKED));

    const { result } = renderAuth();
    expect(result.current.status).toBe("authenticated");
    // A page asks for its data before the refusal arrives.
    const request = result.current.authorisedRequest("/loans").catch((error) => error);
    await act(async () => {
      await request;
    });
    await flush();

    expect(result.current.status).toBe("unauthenticated");
    expect(result.current.sessionRestoreMessage).not.toBeNull();
    expect(localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
    expect(mockAuthRequest.mock.calls.map(([path]) => path)).toEqual(["/auth/refresh"]);
  });

  it("renews a lapsed token once before the first requests of a page", async () => {
    seedSession({ user: createAuthUser(), expiresAt: Date.now() - 1 });
    mockAuthRequest.mockImplementation(async (path: string, options?: { token?: string }) =>
      path === "/auth/refresh"
        ? createAuthResult({ accessToken: "access-token-2", refreshToken: "refresh-token-2" })
        : { path, token: options?.token }
    );

    const { result } = renderAuth();
    let answers: unknown;
    await act(async () => {
      answers = await Promise.all([
        result.current.authorisedRequest("/loans"),
        result.current.authorisedRequest("/goals"),
      ]);
    });

    expect(answers).toEqual([
      { path: "/loans", token: "access-token-2" },
      { path: "/goals", token: "access-token-2" },
    ]);
    expect(mockAuthRequest.mock.calls.filter(([path]) => path === "/auth/refresh")).toHaveLength(1);
  });

  it("renews a lapsed token on load without asking /auth/me first", async () => {
    seedSession({ expiresAt: Date.now() - 1 });
    const user = createAuthUser();
    mockAuthRequest.mockResolvedValue(
      createAuthResult({ user, accessToken: "access-token-2", refreshToken: "refresh-token-2" })
    );

    const { result } = renderAuth();
    await flush();
    await flush();

    expect(result.current.status).toBe("authenticated");
    expect(result.current.user).toEqual(user);
    expect(mockFetchCurrentUser).not.toHaveBeenCalled();
    expect(mockAuthRequest.mock.calls.map(([path]) => path)).toEqual(["/auth/refresh"]);
  });

  it("keeps a lapsed login while the server is down, and renews it once it answers", async () => {
    jest.useFakeTimers();
    seedSession({ expiresAt: Date.now() - 1 });
    mockRefreshSession
      .mockRejectedValueOnce(createApiError(AuthErrorCode.NETWORK_ERROR))
      .mockResolvedValueOnce(createAuthResult({ user: createAuthUser() }));

    const { result } = renderAuth();
    await flush();
    expect(result.current.isReconnecting).toBe(true);
    expect(localStorage.getItem(AUTH_STORAGE_KEY)).not.toBeNull();

    await act(async () => {
      await jest.advanceTimersByTimeAsync(1_000);
    });
    expect(result.current.status).toBe("authenticated");
  });

  it("renews a login whose token was retired, and ends it only when the renewal is refused", async () => {
    seedSession();
    const user = createAuthUser();
    mockFetchCurrentUser.mockRejectedValue(createApiError(AuthErrorCode.SESSION_REVOKED));
    mockRefreshSession.mockResolvedValueOnce(createAuthResult({ user }));

    const first = renderAuth();
    await flush();
    expect(first.result.current.status).toBe("authenticated");
    first.unmount();

    mockRefreshSession.mockRejectedValueOnce(createApiError(AuthErrorCode.SESSION_REVOKED));
    const second = renderAuth();
    await flush();
    expect(second.result.current.status).toBe("unauthenticated");
    expect(second.result.current.sessionRestoreMessage).not.toBeNull();
  });

  it("waits for the 60s refresh window and shares one in-flight refresh", async () => {
    const now = new Date("2026-11-29T10:00:00.000Z").getTime();
    jest.useFakeTimers();
    jest.setSystemTime(now);
    // The refresh timer adds up to 20s of cross-tab jitter; pin it to zero so the 60s skew
    // window is asserted exactly.
    const randomSpy = jest.spyOn(Math, "random").mockReturnValue(0);

    seedSession({ expiresAt: now + 120_000 });
    const user = createAuthUser();
    mockFetchCurrentUser.mockResolvedValue(user);

    const refreshResponse = createDeferred<AuthResult>();
    const alreadyExpired = new Set<string>();
    mockAuthRequest.mockImplementation(
      async (path: string, options?: { token?: string }) => {
        if (path === "/auth/me") {
          return { user };
        }
        if (path === "/auth/refresh") {
          return refreshResponse.promise;
        }
        if (!alreadyExpired.has(path)) {
          alreadyExpired.add(path);
          throw createApiError(AuthErrorCode.TOKEN_EXPIRED);
        }
        return { path, token: options?.token };
      }
    );

    const { result } = renderAuth();
    await flush();
    expect(result.current.status).toBe("authenticated");
    expect(mockRefreshSession).not.toHaveBeenCalled();

    await act(async () => {
      await jest.advanceTimersByTimeAsync(59_999);
    });
    expect(mockRefreshSession).not.toHaveBeenCalled();
    expect(mockAuthRequest.mock.calls.filter(([path]) => path === "/auth/refresh")).toHaveLength(0);

    await act(async () => {
      await jest.advanceTimersByTimeAsync(1);
    });
    expect(mockRefreshSession).toHaveBeenCalledTimes(1);
    expect(mockAuthRequest.mock.calls.filter(([path]) => path === "/auth/refresh")).toHaveLength(1);

    // Two requests blocked by token_expired join that refresh instead of starting
    // another one: single-flight lives in auth.service's refreshSession.
    const first = result.current.authorisedRequest("/data/1");
    const second = result.current.authorisedRequest("/data/2");
    await flush();
    expect(mockAuthRequest.mock.calls.filter(([path]) => path === "/auth/refresh")).toHaveLength(1);

    await act(async () => {
      refreshResponse.resolve(
        createAuthResult({ accessToken: "access-token-2", refreshToken: "refresh-token-2" })
      );
      await Promise.resolve();
    });

    await expect(first).resolves.toEqual({ path: "/data/1", token: "access-token-2" });
    await expect(second).resolves.toEqual({ path: "/data/2", token: "access-token-2" });
    expect(mockAuthRequest.mock.calls.filter(([path]) => path === "/auth/refresh")).toHaveLength(1);
    randomSpy.mockRestore();
  });
});
