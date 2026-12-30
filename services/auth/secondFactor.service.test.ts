import { startAuthentication, startRegistration } from "@simplewebauthn/browser";
import {
  approveWithPasskey,
  changePassword,
  finishPasswordReset,
  getStoredTokens,
  getUsableMethods,
  login,
  loginWithAuthenticator,
  loginWithNewAuthenticator,
  loginWithNewPasskey,
  loginWithPasskey,
  loginWithRecoveryCode,
  register,
  startPasswordReset,
} from "@/services/auth";
import { Gender } from "@/types/AuthTypes";
import type { PasskeyCreatePrompt } from "@/types/AuthTypes";
import { createAuthResult, createSuccessResponse } from "@/tests/factories/authFactories";

jest.mock("@simplewebauthn/browser", () => ({
  browserSupportsWebAuthn: jest.fn(() => true),
  startAuthentication: jest.fn(),
  startRegistration: jest.fn(),
}));

const mockBrowser = jest.requireMock<{ browserSupportsWebAuthn: jest.Mock }>(
  "@simplewebauthn/browser",
);
const mockProve = startAuthentication as unknown as jest.Mock;
const mockCreate = startRegistration as unknown as jest.Mock;
const fetchMock = jest.fn();

const passkeyOptions = { challenge: "abc" };
const answer = { id: "key-1" };
const prompt = { ticket: "t-1", expiresIn: 300, passkeyOptions };

const sentPath = () => new URL(fetchMock.mock.calls[0][0] as string).pathname;
const sentBody = () => JSON.parse(fetchMock.mock.calls[0][1].body as string) as unknown;

describe("second factor service", () => {
  beforeEach(() => {
    window.localStorage.clear();
    fetchMock.mockReset().mockResolvedValue(createSuccessResponse(createAuthResult()));
    mockProve.mockReset().mockResolvedValue(answer);
    mockCreate.mockReset().mockResolvedValue(answer);
    mockBrowser.browserSupportsWebAuthn.mockReturnValue(true);
    global.fetch = fetchMock;
  });

  it.each([
    ["signing in", () => login({ identifier: "probe1", password: "abc12345" })],
    [
      "signing up",
      () =>
        register({
          username: "probe1",
          email: "probe1@example.com",
          firstName: "Probe",
          lastName: "One",
          country: "IN",
          gender: Gender.OTHER,
          password: "abc12345",
        }),
    ],
  ])("stores nothing when %s still needs a second step", async (_name, send) => {
    const step = { secondFactorStep: "verify", ticket: "t-1", expiresIn: 300, methods: [] };
    fetchMock.mockResolvedValue(createSuccessResponse(step));

    expect(await send()).toEqual(step);
    expect(getStoredTokens()).toBeNull();
  });

  it.each<[string, () => Promise<unknown>, unknown]>([
    [
      "/auth/login/authenticator",
      () => loginWithAuthenticator("t-1", "123456"),
      { ticket: "t-1", authenticatorCode: "123456" },
    ],
    [
      "/auth/login/authenticator/new",
      () => loginWithNewAuthenticator("t-1", "123456"),
      { ticket: "t-1", authenticatorCode: "123456" },
    ],
    [
      "/auth/login/recovery",
      () => loginWithRecoveryCode("t-1", "ABCD"),
      { ticket: "t-1", recoveryCode: "ABCD" },
    ],
    [
      "/auth/reset-password",
      () =>
        finishPasswordReset("abc12345", {
          identifier: "probe1",
          authenticatorCode: "123456",
          recoveryCode: "ABCD",
        }),
      {
        newPassword: "abc12345",
        identifier: "probe1",
        authenticatorCode: "123456",
        recoveryCode: "ABCD",
      },
    ],
  ])("posts to %s, and leaves storing a session to the caller", async (path, send, body) => {
    await send();

    expect(sentPath()).toBe(path);
    expect(sentBody()).toEqual(body);
    expect(getStoredTokens()).toBeNull();
  });

  it("names a new passkey after the device", async () => {
    jest
      .spyOn(window.navigator, "userAgent", "get")
      .mockReturnValue("Mozilla/5.0 (Linux; Android 16; Pixel 9) Chrome/143.0");

    await loginWithNewPasskey(prompt as unknown as PasskeyCreatePrompt);

    expect(sentBody()).toEqual({ ticket: "t-1", response: answer, name: "Android" });
  });

  it("asks for a passkey first, and then signs in with the answer", async () => {
    fetchMock.mockResolvedValueOnce(createSuccessResponse(prompt));

    await loginWithPasskey();

    expect(mockProve).toHaveBeenCalledWith({ optionsJSON: passkeyOptions });
    expect(
      fetchMock.mock.calls.map(([url, init]) => [
        new URL(url as string).pathname,
        JSON.parse(init.body as string),
      ]),
    ).toEqual([
      ["/auth/login/passkey/options", {}],
      ["/auth/login/passkey", { ticket: "t-1", response: answer }],
    ]);
    expect(getStoredTokens()).toBeNull();
  });

  it("asks the server for nothing in a browser without passkeys", async () => {
    mockBrowser.browserSupportsWebAuthn.mockReturnValue(false);

    for (const ask of [loginWithPasskey, startPasswordReset]) {
      await expect(ask()).rejects.toMatchObject({ name: "NotSupportedError" });
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("offers a passkey only where it can be used, unless it is all there is", () => {
    expect(getUsableMethods(["passkey", "authenticator"])).toEqual(["passkey", "authenticator"]);
    expect(getUsableMethods(["passkey", "authenticator"], false)).toEqual(["authenticator"]);
    expect(getUsableMethods(["passkey"], false)).toEqual(["passkey"]);
    mockBrowser.browserSupportsWebAuthn.mockReturnValue(false);
    expect(getUsableMethods(["passkey", "recovery_code"])).toEqual(["recovery_code"]);
  });

  it("says what a passkey is asked for, and sends the answer with the new password", async () => {
    const request = jest.fn().mockResolvedValue(prompt);

    await changePassword(request, "new", await approveWithPasskey(request, "change_password"));

    expect(request.mock.calls).toEqual([
      ["/auth/second-factor/check", { method: "POST", body: { purpose: "change_password" } }],
      [
        "/auth/change-password",
        {
          method: "POST",
          body: { newPassword: "new", passkey: { ticket: "t-1", response: answer } },
        },
      ],
    ]);
  });
});
