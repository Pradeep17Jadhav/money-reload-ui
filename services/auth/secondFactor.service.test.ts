import { startAuthentication, startRegistration } from "@simplewebauthn/browser";
import {
  answerWithPasskey,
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
  startSecondFactorCheck,
} from "@/services/auth";
import { Gender } from "@/types/AuthTypes";
import type { PasskeyCreatePrompt, VerifyPrompt } from "@/types/AuthTypes";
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
const prompt = {
  ticket: "t-1",
  expiresIn: 300,
  methods: ["passkey"],
  passkeyOptions,
} as unknown as VerifyPrompt;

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
    const step = { secondFactorStep: "enrol", ticket: "t-1", expiresIn: 900 };
    fetchMock.mockResolvedValue(createSuccessResponse(step));

    expect(await send()).toEqual(step);
    expect(getStoredTokens()).toBeNull();
  });

  it.each<[string, () => Promise<unknown>, unknown]>([
    ["/auth/login/passkey", () => loginWithPasskey(prompt), { ticket: "t-1", response: answer }],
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
      () => finishPasswordReset(prompt, "abc12345"),
      { ticket: "t-1", newPassword: "abc12345", passkeyResponse: answer },
    ],
    [
      "/auth/reset-password",
      () => finishPasswordReset(prompt, "abc12345", "123456"),
      { ticket: "t-1", newPassword: "abc12345", authenticatorCode: "123456" },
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

  it("shows no prompt when none of the passkeys works on this address", async () => {
    await expect(answerWithPasskey({ ...prompt, passkeyOptions: null })).rejects.toMatchObject({
      name: "SecurityError",
    });
    expect(mockProve).not.toHaveBeenCalled();
  });

  it("offers a passkey only where it can be used, unless it is all there is", () => {
    expect(getUsableMethods(["passkey", "authenticator"], true)).toEqual([
      "passkey",
      "authenticator",
    ]);
    expect(getUsableMethods(["passkey", "authenticator"], false)).toEqual(["authenticator"]);
    expect(getUsableMethods(["passkey"], false)).toEqual(["passkey"]);
    mockBrowser.browserSupportsWebAuthn.mockReturnValue(false);
    expect(getUsableMethods(["passkey", "recovery_code"], true)).toEqual(["recovery_code"]);
  });

  it("says what a check is for, and adds the proof to a changed password", async () => {
    const request = jest.fn().mockResolvedValue({});

    await startSecondFactorCheck(request, "change_password");
    await changePassword(
      request,
      { currentPassword: "old", newPassword: "new" },
      { authenticatorCode: "123456" },
    );

    expect(request.mock.calls).toEqual([
      ["/auth/second-factor/check", { method: "POST", body: { purpose: "change_password" } }],
      [
        "/auth/change-password",
        {
          method: "POST",
          body: { currentPassword: "old", newPassword: "new", authenticatorCode: "123456" },
        },
      ],
    ]);
  });
});
