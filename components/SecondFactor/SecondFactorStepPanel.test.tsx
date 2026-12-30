import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginPanel from "@/components/LoginPanel/LoginPanel";
import { useAuth } from "@/contexts/authContext";
import {
  loginWithAuthenticator,
  loginWithNewAuthenticator,
  loginWithNewPasskey,
  loginWithPasskey,
  loginWithRecoveryCode,
} from "@/services/auth";
import { AuthErrorCode } from "@/types/AuthTypes";
import { createApiError, createAuthResult, createDeferred } from "@/tests/factories/authFactories";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@simplewebauthn/browser", () => ({ browserSupportsWebAuthn: jest.fn(() => true) }));
jest.mock("@/services/auth", () => ({
  ...jest.requireActual<typeof import("@/services/auth")>("@/services/auth"),
  loginWithPasskey: jest.fn(),
  loginWithNewPasskey: jest.fn(),
  loginWithAuthenticator: jest.fn(),
  loginWithNewAuthenticator: jest.fn(),
  loginWithRecoveryCode: jest.fn(),
}));

const { browserSupportsWebAuthn: mockSupports } = jest.requireMock<{
  browserSupportsWebAuthn: jest.Mock;
}>("@simplewebauthn/browser");
const mockUseAuth = useAuth as unknown as jest.Mock;
const mockVerify = loginWithPasskey as unknown as jest.Mock;
const mockEnrol = loginWithNewPasskey as unknown as jest.Mock;
const mockCode = loginWithAuthenticator as unknown as jest.Mock;
const mockEnrolApp = loginWithNewAuthenticator as unknown as jest.Mock;
const mockRecover = loginWithRecoveryCode as unknown as jest.Mock;
const signIn = jest.fn();
const completeSignIn = jest.fn();

const passkeyOptions = { challenge: "abc" };
const verifyStep = {
  secondFactorStep: "verify",
  ticket: "t-1",
  expiresIn: 300,
  methods: ["passkey", "authenticator", "recovery_code"],
  passkeyOptions,
};
const appStep = { ...verifyStep, methods: ["authenticator", "recovery_code"], passkeyOptions: null };
const enrolStep = {
  secondFactorStep: "enrol",
  ticket: "t-1",
  expiresIn: 900,
  passkeyOptions,
  authenticator: {
    secret: "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP",
    uri: "otpauth://totp/MoneyReload:probe1?secret=JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP&issuer=MoneyReload",
  },
};
const recoveryCodes = ["AAAA-1111", "BBBB-2222"];
const closedPrompt = () => new DOMException("closed", "NotAllowedError");

const signInWith = async (step: unknown) => {
  signIn.mockResolvedValue(step);
  const user = userEvent.setup();
  render(<LoginPanel />);
  await user.type(screen.getByLabelText("username or email"), "probe1");
  await user.type(screen.getByLabelText("password"), "abc12345");
  await user.click(screen.getByRole("button", { name: "sign in" }));
  return user;
};

const codeField = () => screen.findByLabelText("Code from your authenticator app");

beforeEach(() => {
  [signIn, completeSignIn, mockVerify, mockEnrol, mockCode, mockEnrolApp, mockRecover].forEach(
    (mock) => mock.mockReset(),
  );
  mockSupports.mockReturnValue(true);
  mockUseAuth.mockReturnValue({ sessionRestoreMessage: null, signIn, completeSignIn });
});

describe("proving the second step of signing in", () => {
  it("opens the passkey prompt by itself, once, and then the session", async () => {
    const result = createAuthResult();
    mockVerify.mockResolvedValue(result);

    await signInWith(verifyStep);

    await waitFor(() => expect(completeSignIn).toHaveBeenCalledWith(result));
    expect(mockVerify).toHaveBeenCalledTimes(1);
    expect(mockVerify).toHaveBeenCalledWith(verifyStep);
  });

  it("lets someone who closed the prompt try again", async () => {
    mockVerify.mockRejectedValueOnce(closedPrompt()).mockResolvedValue(createAuthResult());

    const user = await signInWith(verifyStep);

    expect(await screen.findByRole("alert")).toHaveTextContent(/closed or timed out/i);
    expect(completeSignIn).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "use passkey" }));
    await waitFor(() => expect(completeSignIn).toHaveBeenCalledTimes(1));
  });

  it.each([AuthErrorCode.PASSKEY_FAILED, AuthErrorCode.SECOND_FACTOR_EXPIRED])(
    "goes back to the password with the reason after %s",
    async (code) => {
      mockVerify.mockRejectedValue(createApiError(code, { status: 401 }));

      await signInWith(verifyStep);

      expect(await screen.findByLabelText("password")).toBeInTheDocument();
      expect(screen.getByRole("alert")).toHaveTextContent(/passkey|start again/i);
    },
  );

  it("asks for the code at once when the account has no passkey, and sends it once", async () => {
    const answer = createDeferred<unknown>();
    mockCode.mockReturnValue(answer.promise);

    const user = await signInWith(appStep);
    expect(await codeField()).toHaveAttribute("autocomplete", "one-time-code");
    expect(await codeField()).toHaveAttribute("inputmode", "numeric");
    expect(screen.queryByRole("button", { name: "Use a passkey" })).not.toBeInTheDocument();
    // The last digit sends the form, and so does Enter.
    await user.type(await codeField(), "123456{Enter}");
    await user.keyboard("{Enter}");

    await waitFor(() => expect(mockCode).toHaveBeenCalledWith("t-1", "123456"));
    const result = createAuthResult();
    await act(async () => answer.resolve(result));
    expect(completeSignIn).toHaveBeenCalledWith(result);
    expect(mockCode).toHaveBeenCalledTimes(1);
    expect(mockVerify).not.toHaveBeenCalled();
  });

  it("takes a code pasted with a space, and empties the boxes after a wrong one", async () => {
    mockCode
      .mockRejectedValueOnce(
        createApiError(AuthErrorCode.AUTHENTICATOR_CODE_INVALID, { status: 401 }),
      )
      .mockResolvedValue(createAuthResult());

    const user = await signInWith(appStep);
    await user.click(await codeField());
    await user.paste("111 222");

    expect(await screen.findByText(/code is not right, or it was already used/i)).toBeInTheDocument();
    expect(await codeField()).toHaveValue("");
    expect(await codeField()).toHaveAttribute("aria-invalid", "true");
    await user.type(await codeField(), "333444");
    await waitFor(() => expect(completeSignIn).toHaveBeenCalledTimes(1));
    expect(mockCode.mock.calls).toEqual([
      ["t-1", "111222"],
      ["t-1", "333444"],
    ]);
  });

  it("says how long codes are paused", async () => {
    mockCode.mockRejectedValue(
      createApiError(AuthErrorCode.AUTHENTICATOR_LOCKED, { status: 429, retryAfter: 900 }),
    );

    const user = await signInWith(appStep);
    await user.type(await codeField(), "123456");

    expect(await screen.findByRole("alert")).toHaveTextContent(/paused.*about 15 minutes/i);
  });

  it("switches between the methods the account has", async () => {
    mockVerify.mockRejectedValue(closedPrompt());

    const user = await signInWith(verifyStep);
    await user.click(await screen.findByRole("button", { name: "Use an authenticator code" }));
    expect(await codeField()).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Use a passkey" }));
    expect(screen.getByRole("button", { name: "use passkey" })).toBeInTheDocument();
    // Only the first prompt opens by itself.
    expect(mockVerify).toHaveBeenCalledTimes(1);
  });

  it("takes a recovery code, and stays on it after a wrong one", async () => {
    mockRecover
      .mockRejectedValueOnce(createApiError(AuthErrorCode.RECOVERY_CODE_INVALID, { status: 401 }))
      .mockResolvedValue(createAuthResult());

    const user = await signInWith(appStep);
    await user.click(await screen.findByRole("button", { name: "Use a recovery code" }));
    await user.type(screen.getByLabelText("recovery code"), "ABCD-1234");
    await user.click(screen.getByRole("button", { name: "sign in" }));

    expect(await screen.findByText(/recovery code is not right/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "sign in" }));
    await waitFor(() => expect(completeSignIn).toHaveBeenCalledTimes(1));
    expect(mockRecover).toHaveBeenCalledWith("t-1", "ABCD-1234");
  });

  it("starts with the next method when no passkey works on this address", async () => {
    await signInWith({ ...verifyStep, passkeyOptions: null });

    expect(await codeField()).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Use a passkey" })).not.toBeInTheDocument();
    expect(mockVerify).not.toHaveBeenCalled();
  });

  it("says why nothing works when the only passkey belongs to another address", async () => {
    await signInWith({ ...verifyStep, methods: ["passkey"], passkeyOptions: null });

    expect(await screen.findByRole("alert")).toHaveTextContent(/works on this address/i);
    expect(mockVerify).not.toHaveBeenCalled();
  });
});

describe("setting up the first method", () => {
  it("creates a passkey, and opens the session only once the codes are saved", async () => {
    const result = { ...createAuthResult(), recoveryCodes };
    mockEnrol.mockResolvedValue(result);

    const user = await signInWith(enrolStep);
    await user.click(await screen.findByRole("button", { name: "create passkey" }));

    expect(await screen.findByTestId("recovery-codes")).toHaveTextContent("AAAA-1111BBBB-2222");
    expect(completeSignIn).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "I have saved them" }));
    expect(completeSignIn).toHaveBeenCalledWith(result);
  });

  it("sets up an authenticator app from the QR code, the button or the key", async () => {
    const result = { ...createAuthResult(), recoveryCodes };
    mockEnrolApp
      .mockRejectedValueOnce(
        createApiError(AuthErrorCode.AUTHENTICATOR_CODE_INVALID, { status: 401 }),
      )
      .mockResolvedValue(result);

    const user = await signInWith(enrolStep);
    await user.click(await screen.findByRole("radio", { name: /authenticator app/i }));

    expect(screen.getByRole("img", { name: "Setup code for your authenticator app" })).toBeInTheDocument();
    expect(screen.getByText("JBSW Y3DP EHPK 3PXP JBSW Y3DP EHPK 3PXP")).toBeInTheDocument();
    // Hidden by a media query on a computer. Not a link, so that analytics cannot record the key.
    expect(screen.getByText("Open in authenticator app")).toBeInTheDocument();
    expect(document.querySelector('a[href^="otpauth:"]')).toBeNull();
    // The picture holds the key, so it cannot be saved.
    expect(screen.queryByRole("button", { name: /download/i })).not.toBeInTheDocument();

    await user.type(screen.getByLabelText("Code the app shows"), "111111");
    expect(await screen.findByText(/code is not right/i)).toBeInTheDocument();
    await user.type(screen.getByLabelText("Code the app shows"), "222222");

    expect(await screen.findByTestId("recovery-codes")).toHaveTextContent("AAAA-1111");
    expect(completeSignIn).not.toHaveBeenCalled();
    expect(mockEnrolApp).toHaveBeenLastCalledWith("t-1", "222222");
    await user.click(screen.getByRole("button", { name: "I have saved them" }));
    expect(completeSignIn).toHaveBeenCalledWith(result);
  });

  it("offers the app first in a browser without passkeys", async () => {
    mockSupports.mockReturnValue(false);

    await signInWith(enrolStep);

    expect(await screen.findByLabelText("Code the app shows")).toBeInTheDocument();
  });

  it("offers a new setup code once the old one has run out", async () => {
    const user = await signInWith({ ...enrolStep, expiresIn: 0 });
    await user.click(await screen.findByRole("radio", { name: /authenticator app/i }));

    await waitFor(() => expect(screen.getByLabelText("Code the app shows")).toBeDisabled());
    await user.click(screen.getByRole("button", { name: /new|refresh|again/i }));

    expect(await screen.findByLabelText("password")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(/expired/i);
  });

  it("goes back to the password when someone else enrolled first", async () => {
    mockEnrol.mockRejectedValue(
      createApiError(AuthErrorCode.SECOND_FACTOR_EXPIRED, { status: 401 }),
    );

    const user = await signInWith(enrolStep);
    await user.click(await screen.findByRole("button", { name: "create passkey" }));

    expect(await screen.findByLabelText("password")).toBeInTheDocument();
    expect(completeSignIn).not.toHaveBeenCalled();
  });
});
