import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ChangePasswordDialog from "@/components/Profile/ChangePasswordDialog/ChangePasswordDialog";
import { useAuth } from "@/contexts/authContext";
import { createApiError, createDeferred } from "@/tests/factories/authFactories";

jest.mock("@/contexts/authContext", () => ({
  useAuth: jest.fn(),
}));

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

    expect(screen.queryByRole("button", { name: /show current password/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /show new password/i })).toBeNull();
    expect(screen.getByRole("button", { name: /show confirm new password/i })).toBeInTheDocument();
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

  it("ignores a second click while the request is in flight", async () => {
    const deferred = createDeferred<void>();
    authorisedRequest.mockReturnValue(deferred.promise);
    const interact = renderDialog();

    await interact.type(screen.getByLabelText("current password"), "Str0ng!pass");
    await interact.type(screen.getByLabelText("new password"), "N3w!password");
    await interact.type(screen.getByLabelText("confirm new password"), "N3w!password");

    const submit = screen.getByRole("button", { name: "change password" });
    await interact.click(submit);
    await interact.click(submit);

    expect(authorisedRequest).toHaveBeenCalledTimes(1);
    expect(submit).toBeDisabled();

    deferred.resolve();
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });
});
