import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { startAuthentication } from "@simplewebauthn/browser";
import ChangePasswordDialog from "@/components/Profile/ChangePasswordDialog/ChangePasswordDialog";
import { useAuth } from "@/contexts/authContext";
import { createApiError } from "@/tests/factories/authFactories";

jest.mock("@/contexts/authContext", () => ({
  useAuth: jest.fn(),
}));

jest.mock("@simplewebauthn/browser", () => ({
  browserSupportsWebAuthn: () => true,
  startAuthentication: jest.fn(),
}));

const mockProve = startAuthentication as unknown as jest.Mock;
const mockUseAuth = useAuth as unknown as jest.Mock;
const authorisedRequest = jest.fn();
const onClose = jest.fn();

const renderDialog = () => {
  const interact = userEvent.setup();

  render(<ChangePasswordDialog open onClose={onClose} />);

  return interact;
};

describe("ChangePasswordDialog", () => {
  beforeEach(() => {
    cleanup();
    authorisedRequest.mockReset();
    onClose.mockReset();
    mockUseAuth.mockReturnValue({ authorisedRequest });
  });

  it("masks both fields and only offers a reveal toggle on the confirm field", () => {
    renderDialog();

    // `getByRole` fails when there is more than one.
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(screen.getByLabelText("new password")).toHaveAttribute("type", "password");
    expect(screen.getByLabelText("confirm new password")).toHaveAttribute("type", "text");
  });

  it("applies the registration rules to the new password and checks confirmation", async () => {
    const interact = renderDialog();

    await interact.type(screen.getByLabelText("new password"), "short1");
    await interact.type(screen.getByLabelText("confirm new password"), "short1");

    expect(await screen.findByText(/at least 8 characters/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "continue" })).toBeDisabled();

    await interact.clear(screen.getByLabelText("new password"));
    await interact.type(screen.getByLabelText("new password"), "N3w!password");
    await interact.clear(screen.getByLabelText("confirm new password"));
    await interact.type(screen.getByLabelText("confirm new password"), "different1");

    expect(await screen.findByText("Passwords do not match.")).toBeInTheDocument();
  });

  describe("confirming it", () => {
    const newPassword = "N3w!password";
    const passkey = { site: "localhost", isCounted: true };
    const app = { createdAt: "2026-12-02T10:00:00.000Z", lastUsedAt: null };
    const changes = () =>
      authorisedRequest.mock.calls
        .filter(([path]) => path === "/auth/change-password")
        .map(([, init]) => (init as { body: unknown }).body);

    /** `refusal` answers the first change. */
    const choosePassword = async (security: object, refusal?: Error) => {
      let refusals = refusal ? [refusal] : [];
      authorisedRequest.mockImplementation(async (path: string) => {
        if (path === "/auth/second-factor") {
          return { passkeys: [], authenticator: null, recoveryCodesLeft: 8, ...security };
        }
        if (path === "/auth/second-factor/check") {
          return { ticket: "t-1", expiresIn: 300, passkeyOptions: { challenge: "abc" } };
        }
        const [next] = refusals;
        refusals = [];
        if (next) throw next;
        return undefined;
      });
      const interact = renderDialog();
      await interact.type(screen.getByLabelText("new password"), newPassword);
      await interact.type(screen.getByLabelText("confirm new password"), newPassword);
      await interact.click(screen.getByRole("button", { name: "continue" }));
      return interact;
    };

    beforeEach(() => mockProve.mockReset().mockResolvedValue({ id: "key-1" }));

    it("takes a passkey alone, without the current password", async () => {
      const interact = await choosePassword({ passkeys: [passkey] });

      await interact.click(await screen.findByRole("button", { name: "use passkey" }));

      await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
      expect(changes()).toEqual([
        { newPassword, passkey: { ticket: "t-1", response: { id: "key-1" } } },
      ]);
      expect(await screen.findByText("Password updated.")).toBeInTheDocument();
    });

    it("takes the current password with a code, also after a wrong code", async () => {
      const interact = await choosePassword(
        { authenticator: app },
        createApiError("authenticator_code_invalid", { status: 401 }),
      );

      await interact.type(await screen.findByLabelText("current password"), "Str0ng!pass");
      expect(screen.queryByRole("button", { name: /passkey|recovery/i })).not.toBeInTheDocument();
      await interact.type(screen.getByLabelText("Code from your authenticator app"), "111111");
      expect(await screen.findByText(/code is not right/i)).toBeInTheDocument();
      expect(onClose).not.toHaveBeenCalled();
      await interact.type(screen.getByLabelText("Code from your authenticator app"), "222222");

      await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
      expect(changes()).toEqual([
        { newPassword, currentPassword: "Str0ng!pass", authenticatorCode: "111111" },
        { newPassword, currentPassword: "Str0ng!pass", authenticatorCode: "222222" },
      ]);
    });

    it("shows a wrong current password on its field", async () => {
      const interact = await choosePassword(
        { authenticator: app },
        createApiError("invalid_credentials", { status: 401 }),
      );

      await interact.type(await screen.findByLabelText("current password"), "Wr0ng!pass");
      await interact.type(screen.getByLabelText("Code from your authenticator app"), "111111");

      expect(await screen.findByText(/password is not right/i)).toBeInTheDocument();
      expect(onClose).not.toHaveBeenCalled();
    });

    it("changes nothing when the prompt is closed, and offers the code instead", async () => {
      mockProve.mockRejectedValue(new DOMException("closed", "NotAllowedError"));
      const interact = await choosePassword({ passkeys: [passkey], authenticator: app });

      await interact.click(await screen.findByRole("button", { name: "use passkey" }));
      expect(await screen.findByRole("alert")).toHaveTextContent(/closed or timed out/i);
      expect(changes()).toEqual([]);

      await interact.click(screen.getByRole("button", { name: "Use an authenticator code" }));
      expect(screen.getByLabelText("current password")).toBeInTheDocument();
    });

    it.each([
      ["has no method", {}],
      ["has a passkey for another address only", { passkeys: [{ ...passkey, site: "a.example" }] }],
    ])("says what is missing when the account %s", async (_label, security) => {
      await choosePassword(security);

      expect(await screen.findByTestId("change-password-banner")).toHaveTextContent(/add one first/i);
      expect(screen.getByLabelText("new password")).toBeInTheDocument();
      expect(changes()).toEqual([]);
    });
  });
});
