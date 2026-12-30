import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { startAuthentication, startRegistration } from "@simplewebauthn/browser";
import SecurityPanel from "@/components/Profile/SecurityPanel/SecurityPanel";
import { useAuth } from "@/contexts/authContext";
import { forgetCached } from "@/helpers/localCache";
import { AuthErrorCode } from "@/types/AuthTypes";
import type { Passkey, SignInSecurity } from "@/types/AuthTypes";
import { createApiError } from "@/tests/factories/authFactories";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@simplewebauthn/browser", () => ({
  browserSupportsWebAuthn: () => true,
  startAuthentication: jest.fn(),
  startRegistration: jest.fn(),
}));

const mockUseAuth = useAuth as unknown as jest.Mock;
const mockProve = startAuthentication as unknown as jest.Mock;
const mockCreate = startRegistration as unknown as jest.Mock;

const passkey = (overrides: Partial<Passkey> = {}): Passkey => ({
  id: "pk-1",
  name: "Windows",
  site: "localhost",
  isBackedUp: false,
  isCounted: true,
  createdAt: "2026-12-01T10:00:00.000Z",
  lastUsedAt: null,
  ...overrides,
});
const phone = passkey({ id: "pk-2", name: "Android", site: "moneyreload.example" });
const app = { createdAt: "2026-12-02T10:00:00.000Z", lastUsedAt: null };

const passkeyPrompt = { ticket: "t-1", expiresIn: 300, passkeyOptions: { challenge: "abc" } };
const appPrompt = {
  ticket: "t-2",
  expiresIn: 900,
  authenticator: { secret: "JBSWY3DPEHPK3PXP", uri: "otpauth://totp/x?secret=JBSWY3DPEHPK3PXP" },
};
const proof = { passkey: { ticket: "t-1", response: { id: "key-1" } } };
const unauthorised = (code: AuthErrorCode) => createApiError(code, { status: 401 });

/** Answers each endpoint of the panel. An entry of `answers` replaces the default. */
const renderPanel = (state: Partial<SignInSecurity>, answers: Record<string, unknown> = {}) => {
  const byRoute: Record<string, unknown> = {
    "GET /auth/second-factor": {
      passkeys: [],
      authenticator: null,
      recoveryCodesLeft: 8,
      ...state,
    },
    "POST /auth/second-factor/check": passkeyPrompt,
    "POST /auth/passkeys/options": passkeyPrompt,
    "POST /auth/authenticator/options": appPrompt,
    ...answers,
  };
  const request = jest.fn(async (path: string, init?: { method?: string; body?: unknown }) => {
    const answer = byRoute[`${init?.method ?? "GET"} ${path}`];
    if (answer instanceof Error) throw answer;
    return answer;
  });
  mockUseAuth.mockReturnValue({ authorisedRequest: request });
  render(<SecurityPanel />);
  return { request, user: userEvent.setup() };
};

const dialog = () => within(screen.getByTestId("security-dialog"));
const expectClosed = () =>
  waitFor(() => expect(screen.queryByTestId("security-dialog")).not.toBeInTheDocument());

describe("SecurityPanel", () => {
  beforeEach(() => {
    forgetCached("signInSecurity");
    mockProve.mockReset().mockResolvedValue({ id: "key-1" });
    mockCreate.mockReset().mockResolvedValue({ id: "key-2" });
  });

  describe("the first method", () => {
    it("is approved with the password, and shows the recovery codes once", async () => {
      const { request, user } = renderPanel(
        { recoveryCodesLeft: 0 },
        { "POST /auth/passkeys": { passkey: passkey(), recoveryCodes: ["AAAA-1111"] } },
      );

      await screen.findByText(/you have neither yet/i);
      await user.click(screen.getByRole("button", { name: "Add a passkey" }));
      await user.type(dialog().getByLabelText("current password"), "abc12345");
      await user.click(dialog().getByRole("button", { name: "continue" }));
      await user.click(await dialog().findByRole("button", { name: "create passkey" }));

      expect(await dialog().findByTestId("recovery-codes")).toHaveTextContent("AAAA-1111");
      expect(request).toHaveBeenCalledWith("/auth/passkeys/options", {
        method: "POST",
        body: { password: "abc12345" },
      });
      // Only the button that says they are saved closes the codes.
      await user.keyboard("{Escape}");
      expect(screen.getByTestId("recovery-codes")).toBeInTheDocument();
      await user.click(dialog().getByRole("button", { name: "I have saved them" }));
      await expectClosed();
    });

    it("can be an authenticator app", async () => {
      const { request, user } = renderPanel(
        { recoveryCodesLeft: 0 },
        { "POST /auth/authenticator": { authenticator: app, recoveryCodes: ["AAAA-1111"] } },
      );

      await user.click(
        await screen.findByRole("button", { name: "Set up an authenticator app" }),
      );
      await user.type(dialog().getByLabelText("current password"), "abc12345");
      await user.click(dialog().getByRole("button", { name: "continue" }));
      expect(await dialog().findByText("JBSW Y3DP EHPK 3PXP")).toBeInTheDocument();
      await user.type(dialog().getByLabelText("Code the app shows"), "123456");

      expect(await dialog().findByTestId("recovery-codes")).toHaveTextContent("AAAA-1111");
      expect(request).toHaveBeenCalledWith("/auth/authenticator", {
        method: "POST",
        body: { ticket: "t-2", authenticatorCode: "123456" },
      });
    });

    it("says that the password is wrong, not that signing in failed", async () => {
      const { user } = renderPanel(
        { recoveryCodesLeft: 0 },
        { "POST /auth/passkeys/options": unauthorised(AuthErrorCode.INVALID_CREDENTIALS) },
      );

      await screen.findByText(/you have neither yet/i);
      await user.click(screen.getByRole("button", { name: "Add a passkey" }));
      await user.type(dialog().getByLabelText("current password"), "wrong1234");
      await user.click(dialog().getByRole("button", { name: "continue" }));

      expect(await dialog().findByText(/password is not right/i)).toBeInTheDocument();
      expect(dialog().getByLabelText("current password")).toHaveAttribute("aria-invalid", "true");
    });
  });

  it("approves another passkey with one the account has, and never with the password", async () => {
    const { request, user } = renderPanel(
      { passkeys: [passkey()] },
      { "POST /auth/passkeys": { passkey: phone, recoveryCodes: null } },
    );

    await screen.findByText("Windows");
    await user.click(screen.getByRole("button", { name: "Add a passkey" }));
    expect(dialog().queryByLabelText("current password")).not.toBeInTheDocument();
    await user.click(dialog().getByRole("button", { name: "use passkey" }));
    await user.click(await dialog().findByRole("button", { name: "create passkey" }));

    await expectClosed();
    expect(request).toHaveBeenCalledWith("/auth/passkeys/options", { method: "POST", body: proof });
  });

  it("approves a passkey with a code when the app is all there is", async () => {
    const { request, user } = renderPanel({ authenticator: app });

    await screen.findByText("Authenticator app");
    await user.click(screen.getByRole("button", { name: "Add a passkey" }));
    expect(dialog().queryByRole("button", { name: "Use a passkey" })).not.toBeInTheDocument();
    await user.type(dialog().getByLabelText("current password"), "abc12345");
    await user.type(dialog().getByLabelText("Code from your authenticator app"), "123456");

    expect(await dialog().findByRole("button", { name: "create passkey" })).toBeInTheDocument();
    expect(request).toHaveBeenCalledWith("/auth/passkeys/options", {
      method: "POST",
      body: { password: "abc12345", authenticatorCode: "123456" },
    });
  });

  it("sends no code without the password, and shows a wrong password on its own field", async () => {
    const { request, user } = renderPanel(
      { authenticator: app },
      { "POST /auth/passkeys/options": unauthorised(AuthErrorCode.INVALID_CREDENTIALS) },
    );

    await screen.findByText("Authenticator app");
    await user.click(screen.getByRole("button", { name: "Add a passkey" }));
    await user.type(dialog().getByLabelText("Code from your authenticator app"), "123456");
    expect(request).toHaveBeenCalledTimes(1);

    await user.type(dialog().getByLabelText("current password"), "wrong1234");
    await user.click(dialog().getByRole("button", { name: "continue" }));
    expect(await dialog().findByText(/password is not right/i)).toBeInTheDocument();
    expect(dialog().getByLabelText("current password")).toHaveAttribute("aria-invalid", "true");
  });

  it("names the change a passkey is asked for", async () => {
    const { request, user } = renderPanel(
      { passkeys: [passkey()] },
      { "POST /auth/recovery-codes": { recoveryCodes: ["CCCC-3333"] } },
    );

    await user.click(await screen.findByRole("button", { name: "New recovery codes" }));
    await user.click(dialog().getByRole("button", { name: "use passkey" }));

    expect(await dialog().findByTestId("recovery-codes")).toBeInTheDocument();
    expect(request).toHaveBeenCalledWith("/auth/second-factor/check", {
      method: "POST",
      body: { purpose: "renew_recovery_codes" },
    });
  });

  describe("removing", () => {
    it.each([
      ["passkey", { passkeys: [passkey()] }, "Windows"],
      ["authenticator app", { authenticator: app }, "Authenticator app"],
    ])("is not offered for the only %s", async (_kind, state, name) => {
      renderPanel(state);

      await screen.findByText(name);
      expect(screen.queryByRole("button", { name: /^Remove/ })).not.toBeInTheDocument();
      expect(screen.getByText(/add a second one/i)).toBeInTheDocument();
    });

    it("takes either one away when the account has both kinds", async () => {
      const { request, user } = renderPanel({ passkeys: [passkey()], authenticator: app });

      expect(await screen.findByRole("button", { name: "Remove Windows" })).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Remove the authenticator app" }));
      await user.click(dialog().getByRole("button", { name: "use passkey" }));

      await expectClosed();
      expect(request).toHaveBeenCalledWith("/auth/authenticator", {
        method: "DELETE",
        body: proof,
      });
    });

    it("is offered for a passkey that does not count, which is no second method either", async () => {
      renderPanel({ passkeys: [passkey({ isCounted: false })], authenticator: app });

      expect(await screen.findByRole("button", { name: "Remove Windows" })).toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: "Remove the authenticator app" }),
      ).not.toBeInTheDocument();
      expect(screen.getByText(/add a second one/i)).toBeInTheDocument();
    });

    it("says which address a passkey belongs to", async () => {
      const { request, user } = renderPanel({ passkeys: [passkey(), phone] });

      expect(await screen.findByText(/works on moneyreload\.example only/)).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Remove Android" }));
      await user.click(dialog().getByRole("button", { name: "use passkey" }));

      await expectClosed();
      expect(request).toHaveBeenCalledWith("/auth/passkeys/pk-2", { method: "DELETE", body: proof });
    });
  });

  it("replaces the app, and stays on the key after a wrong code", async () => {
    const { user } = renderPanel(
      { authenticator: app },
      { "POST /auth/authenticator": unauthorised(AuthErrorCode.AUTHENTICATOR_CODE_INVALID) },
    );

    await user.click(await screen.findByRole("button", { name: "Replace the authenticator app" }));
    await user.type(dialog().getByLabelText("current password"), "abc12345");
    await user.type(dialog().getByLabelText("Code from your authenticator app"), "123456");
    await user.type(await dialog().findByLabelText("Code the app shows"), "654321");

    expect(await dialog().findByText(/code is not right/i)).toBeInTheDocument();
    expect(dialog().getByText("JBSW Y3DP EHPK 3PXP")).toBeInTheDocument();
  });

  it("starts with a recovery code when no passkey works on this address", async () => {
    const { request, user } = renderPanel(
      { passkeys: [phone] },
      { "POST /auth/recovery-codes": { recoveryCodes: ["CCCC-3333"] } },
    );

    await screen.findByText("Android");
    await user.click(screen.getByRole("button", { name: "New recovery codes" }));
    await user.type(dialog().getByLabelText("current password"), "abc12345");
    await user.type(dialog().getByLabelText("recovery code"), "AAAA-1111");
    await user.click(dialog().getByRole("button", { name: "continue" }));

    expect(await dialog().findByTestId("recovery-codes")).toHaveTextContent("CCCC-3333");
    expect(request).toHaveBeenCalledWith("/auth/recovery-codes", {
      method: "POST",
      body: { password: "abc12345", recoveryCode: "AAAA-1111" },
    });
  });

  it("starts again at the approval when the server has dropped the setup", async () => {
    const { user } = renderPanel(
      { passkeys: [passkey()] },
      { "POST /auth/passkeys": unauthorised(AuthErrorCode.SECOND_FACTOR_EXPIRED) },
    );

    await screen.findByText("Windows");
    await user.click(screen.getByRole("button", { name: "Add a passkey" }));
    await user.click(dialog().getByRole("button", { name: "use passkey" }));
    await user.click(await dialog().findByRole("button", { name: "create passkey" }));

    expect(await dialog().findByTestId("security-banner")).toHaveTextContent(/start again/i);
    expect(dialog().getByRole("button", { name: "use passkey" })).toBeInTheDocument();
  });
});
