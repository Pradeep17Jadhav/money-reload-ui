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

  it("masks all three fields and only offers a reveal toggle on the confirm field", () => {
    renderDialog();

    expect(screen.getByLabelText("current password")).toHaveAttribute("type", "password");
    expect(screen.getByLabelText("new password")).toHaveAttribute("type", "password");
    expect(screen.getByLabelText("confirm new password")).toHaveAttribute("type", "password");

    // `getByRole` fails when there is more than one.
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(screen.getByLabelText("current password")).toHaveAttribute("type", "password");
    expect(screen.getByLabelText("new password")).toHaveAttribute("type", "password");
    expect(screen.getByLabelText("confirm new password")).toHaveAttribute("type", "text");
  });

  it("applies the registration rules to the new password and checks confirmation", async () => {
    const interact = renderDialog();

    await interact.type(screen.getByLabelText("current password"), "Str0ng!pass");
    await interact.type(screen.getByLabelText("new password"), "short1");
    await interact.type(screen.getByLabelText("confirm new password"), "short1");

    expect(await screen.findByText(/at least 8 characters/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "change password" })).toBeDisabled();

    await interact.clear(screen.getByLabelText("new password"));
    await interact.type(screen.getByLabelText("new password"), "N3w!password");
    await interact.clear(screen.getByLabelText("confirm new password"));
    await interact.type(screen.getByLabelText("confirm new password"), "different1");

    expect(await screen.findByText("Passwords do not match.")).toBeInTheDocument();
  });

  it("sends only the current and new password, then shows a success snackbar", async () => {
    authorisedRequest.mockResolvedValue(undefined);
    const interact = renderDialog();

    await interact.type(screen.getByLabelText("current password"), "Str0ng!pass");
    await interact.type(screen.getByLabelText("new password"), "N3w!password");
    await interact.type(screen.getByLabelText("confirm new password"), "N3w!password");
    await interact.click(screen.getByRole("button", { name: "change password" }));

    await waitFor(() => {
      expect(authorisedRequest).toHaveBeenCalledWith("/auth/change-password", {
        method: "POST",
        body: { currentPassword: "Str0ng!pass", newPassword: "N3w!password" },
      });
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("Password updated.")).toBeInTheDocument();
  });

  describe("when the server asks for a second step", () => {
    const passwords = { currentPassword: "Str0ng!pass", newPassword: "N3w!password" };
    const passkeyOptions = { challenge: "abc" };
    const changes = () =>
      authorisedRequest.mock.calls
        .filter(([path]) => path === "/auth/change-password")
        .map(([, init]) => (init as { body: unknown }).body);

    /** `refusal` answers the first change that comes with a code. */
    const submit = async (prompt: { methods: string[]; passkeyOptions: unknown }, refusal?: Error) => {
      let refusals = refusal ? [refusal] : [];
      authorisedRequest.mockImplementation(
        async (path: string, init: { body: { passkey?: unknown; authenticatorCode?: string } }) => {
          if (path === "/auth/second-factor/check") {
            return { ticket: "t-1", expiresIn: 300, ...prompt };
          }
          if (!init.body.passkey && !init.body.authenticatorCode) {
            throw createApiError("second_factor_required", { status: 403 });
          }
          const [next] = refusals;
          refusals = [];
          if (next) throw next;
          return undefined;
        },
      );
      const interact = renderDialog();
      await interact.type(screen.getByLabelText("current password"), passwords.currentPassword);
      await interact.type(screen.getByLabelText("new password"), passwords.newPassword);
      await interact.type(screen.getByLabelText("confirm new password"), passwords.newPassword);
      await interact.click(screen.getByRole("button", { name: "change password" }));
      return interact;
    };

    it("proves the passkey and sends the change again", async () => {
      mockProve.mockReset().mockResolvedValue({ id: "key-1" });
      await submit({ methods: ["passkey"], passkeyOptions });

      await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
      expect(changes()).toEqual([
        passwords,
        { ...passwords, passkey: { ticket: "t-1", response: { id: "key-1" } } },
      ]);
    });

    it("takes a code when the account has only an app, also after a wrong one", async () => {
      mockProve.mockReset();
      const interact = await submit(
        { methods: ["authenticator"], passkeyOptions: null },
        createApiError("authenticator_code_invalid", { status: 401 }),
      );

      const field = await screen.findByLabelText("Code from your authenticator app");
      expect(screen.queryByRole("button", { name: /passkey|recovery/i })).not.toBeInTheDocument();
      await interact.type(field, "111111");
      expect(await screen.findByText(/code is not right/i)).toBeInTheDocument();
      expect(onClose).not.toHaveBeenCalled();
      await interact.type(field, "222222");

      await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
      expect(changes()).toEqual([
        passwords,
        { ...passwords, authenticatorCode: "111111" },
        { ...passwords, authenticatorCode: "222222" },
      ]);
      expect(mockProve).not.toHaveBeenCalled();
    });

    it("changes nothing when the prompt is closed, and lets the person use a code instead", async () => {
      mockProve.mockReset().mockRejectedValue(new DOMException("closed", "NotAllowedError"));
      const interact = await submit({ methods: ["passkey", "authenticator"], passkeyOptions });

      expect(await screen.findByRole("alert")).toHaveTextContent(/closed or timed out/i);
      expect(changes()).toEqual([passwords]);
      expect(onClose).not.toHaveBeenCalled();

      await interact.click(screen.getByRole("button", { name: "Use an authenticator code" }));
      await interact.type(screen.getByLabelText("Code from your authenticator app"), "123456");
      await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    });

    it("says so when none of the passkeys works on this address", async () => {
      mockProve.mockReset();
      await submit({ methods: ["passkey"], passkeyOptions: null });

      expect(await screen.findByRole("alert")).toHaveTextContent(/works on this address/i);
      expect(mockProve).not.toHaveBeenCalled();
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  it("shows a wrong-current-password rejection as a banner", async () => {
    authorisedRequest.mockRejectedValue(
      createApiError("invalid_credentials", { status: 401 })
    );
    const interact = renderDialog();

    await interact.type(screen.getByLabelText("current password"), "Wr0ng!password");
    await interact.type(screen.getByLabelText("new password"), "N3w!password");
    await interact.type(screen.getByLabelText("confirm new password"), "N3w!password");
    await interact.click(screen.getByRole("button", { name: "change password" }));

    expect(await screen.findByTestId("change-password-banner")).toHaveTextContent(
      /could not sign you in/i
    );
    expect(onClose).not.toHaveBeenCalled();
  });
});
