import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { startAuthentication } from "@simplewebauthn/browser";
import ForgotPasswordPanel from "@/components/ForgotPassword/ForgotPasswordPanel";
import { authRequest } from "@/services/apiClient";
import { getStoredTokens } from "@/services/auth";
import { AuthErrorCode } from "@/types/AuthTypes";
import { createApiError } from "@/tests/factories/authFactories";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("@simplewebauthn/browser", () => ({
  browserSupportsWebAuthn: () => true,
  startAuthentication: jest.fn(),
}));
jest.mock("@/services/apiClient", () => ({
  ...jest.requireActual<typeof import("@/services/apiClient")>("@/services/apiClient"),
  authRequest: jest.fn(),
}));

const mockProve = startAuthentication as unknown as jest.Mock;
const mockRequest = authRequest as unknown as jest.Mock;

const refused = () => createApiError(AuthErrorCode.PASSWORD_RESET_FAILED, { status: 401 });
const resets = () =>
  mockRequest.mock.calls
    .filter(([path]) => path === "/auth/reset-password")
    .map(([, init]) => (init as { body: unknown }).body);
/** Each start gets a ticket of its own; the resets are answered one after another. */
const answerWith = (...answers: (Error | undefined)[]) => {
  let tickets = 0;
  const queue = [...answers];
  mockRequest.mockImplementation(async (path: string) => {
    if (path === "/auth/forgot-password") {
      tickets += 1;
      return {
        ticket: `t-${tickets}`,
        expiresIn: 300,
        passkeyOptions: { challenge: "abc" },
      };
    }
    const answer = queue.shift();
    if (answer) throw answer;
    return undefined;
  });
};

const reachLastStep = async (password = "N3w!password") => {
  const user = userEvent.setup();
  render(<ForgotPasswordPanel />);
  await user.type(screen.getByLabelText("new password"), password);
  await user.type(screen.getByLabelText("confirm new password"), password);
  await user.click(screen.getByRole("button", { name: "continue" }));
  await screen.findByRole("heading", { name: "Confirm it is you" });
  return user;
};

const codes = { identifier: "probe1", recoveryCode: "ABCD-1234" };

const typeCodes = async (user: ReturnType<typeof userEvent.setup>, code: string) => {
  await user.click(screen.getByRole("button", { name: "Use an authenticator code" }));
  await user.type(screen.getByLabelText("username or email"), codes.identifier);
  await user.type(screen.getByLabelText("recovery code"), codes.recoveryCode);
  await user.type(screen.getByLabelText("Code from your authenticator app"), code);
};

describe("ForgotPasswordPanel", () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockPush.mockReset();
    mockRequest.mockReset();
    mockProve.mockReset().mockResolvedValue({ id: "key-1" });
  });

  it("says what it needs before anything is sent", async () => {
    await reachLastStep();

    expect(screen.getByText(/passkey you made for this site, or a code/i)).toHaveTextContent(
      /together with one of your recovery codes/i,
    );
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
    expect(mockRequest).not.toHaveBeenCalled();
  });

  it("sets the password with a passkey and goes to the sign-in page, not signed in", async () => {
    answerWith(undefined);

    const user = await reachLastStep();
    expect(mockProve).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "change password" }));

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/login?notice=password_changed"));
    expect(resets()).toEqual([
      { newPassword: "N3w!password", passkey: { ticket: "t-1", response: { id: "key-1" } } },
    ]);
    expect(getStoredTokens()).toBeNull();
  });

  it("sets it with both codes, which are sent once", async () => {
    answerWith(undefined);

    const user = await reachLastStep();
    await typeCodes(user, "123456{Enter}");

    await waitFor(() => expect(mockPush).toHaveBeenCalledTimes(1));
    expect(resets()).toEqual([
      { newPassword: "N3w!password", ...codes, authenticatorCode: "123456" },
    ]);
    expect(mockProve).not.toHaveBeenCalled();
  });

  it("sends nothing while one of the codes is missing", async () => {
    answerWith();
    const user = await reachLastStep();
    await user.click(screen.getByRole("button", { name: "Use an authenticator code" }));
    await user.type(screen.getByLabelText("username or email"), "probe1");
    await user.type(screen.getByLabelText("Code from your authenticator app"), "123456{Enter}");

    expect(screen.getByRole("button", { name: "change password" })).toBeDisabled();
    expect(mockRequest).not.toHaveBeenCalled();
  });

  it("checks the new password like the sign-up form does, before anything is sent", async () => {
    const user = userEvent.setup();
    render(<ForgotPasswordPanel />);
    await user.type(screen.getByLabelText("new password"), "short1");
    await user.type(screen.getByLabelText("confirm new password"), "other123");
    await user.tab();

    expect(await screen.findByText(/at least 8 characters\./i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "continue" })).toBeDisabled();
    expect(mockRequest).not.toHaveBeenCalled();
  });

  it("gives one neutral message for a refusal, and keeps what still holds for the next try", async () => {
    answerWith(refused(), undefined);

    const user = await reachLastStep();
    await typeCodes(user, "111111");

    const banner = await screen.findByRole("alert");
    expect(banner).toHaveTextContent(/could not change the password.*wait an hour/i);
    expect(banner).not.toHaveTextContent(/no account|unknown|wrong code|locked/i);
    await waitFor(() =>
      expect(screen.getByLabelText("Code from your authenticator app")).toHaveValue(""),
    );
    await user.type(screen.getByLabelText("Code from your authenticator app"), "222222");

    await waitFor(() => expect(mockPush).toHaveBeenCalledTimes(1));
    expect(resets()).toMatchObject([
      { ...codes, authenticatorCode: "111111" },
      { ...codes, authenticatorCode: "222222" },
    ]);
  });

  it("lets someone who closed the passkey prompt try again", async () => {
    answerWith(undefined);
    mockProve.mockRejectedValueOnce(new DOMException("closed", "NotAllowedError"));

    const user = await reachLastStep();
    await user.click(screen.getByRole("button", { name: "change password" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/closed or timed out/i);
    await user.click(screen.getByRole("button", { name: "change password" }));

    await waitFor(() => expect(mockPush).toHaveBeenCalledTimes(1));
    expect(resets()).toHaveLength(1);
  });

  it("goes back to the password when the server refuses it", async () => {
    answerWith(
      createApiError(AuthErrorCode.VALIDATION_FAILED, {
        status: 400,
        details: [{ field: "newPassword", code: "invalid", message: "Password is too common." }],
      }),
    );

    const user = await reachLastStep();
    await typeCodes(user, "123456");

    expect(await screen.findByText("Password is too common.")).toBeInTheDocument();
    expect(screen.getByLabelText("new password")).toBeInTheDocument();
  });

  it("says when there were too many attempts", async () => {
    mockRequest.mockRejectedValue(
      createApiError(AuthErrorCode.TOO_MANY_REQUESTS, { status: 429, retryAfter: 120 }),
    );
    const user = await reachLastStep();
    await user.click(screen.getByRole("button", { name: "change password" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/about 2 minutes/i);
  });
});
