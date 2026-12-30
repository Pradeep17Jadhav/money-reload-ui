import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ChangePasswordDialog from "@/components/Profile/ChangePasswordDialog/ChangePasswordDialog";
import EditProfileDialog from "@/components/Profile/EditProfileDialog/EditProfileDialog";
import { useAuth } from "@/contexts/authContext";
import { createAuthUser, createDeferred } from "@/tests/factories/authFactories";

jest.mock("@/contexts/authContext", () => ({
  useAuth: jest.fn(),
}));

const mockUseAuth = useAuth as unknown as jest.Mock;
const authorisedRequest = jest.fn();
const onClose = jest.fn();
const onSaved = jest.fn();
const user = createAuthUser();

type Interact = ReturnType<typeof userEvent.setup>;
type Deferred = ReturnType<typeof createDeferred<unknown>>;

const cases = [
  {
    name: "ChangePasswordDialog",
    renderDialog: () => render(<ChangePasswordDialog open onClose={onClose} />),
    fill: async (interact: Interact) => {
      await interact.type(screen.getByLabelText("new password"), "N3w!password");
      await interact.type(screen.getByLabelText("confirm new password"), "N3w!password");
    },
    submitName: "continue",
    // An account with nothing to confirm with: the dialog stays, with the reason.
    settle: (deferred: Deferred) =>
      deferred.resolve({ passkeys: [], authenticator: null, recoveryCodesLeft: 0 }),
    closedCalls: 0,
    savedCalls: 0,
  },
  {
    name: "EditProfileDialog",
    renderDialog: () =>
      render(<EditProfileDialog open user={user} onClose={onClose} onSaved={onSaved} />),
    fill: async () => {},
    submitName: "save profile",
    // The profile endpoint resolves with the updated user.
    settle: (deferred: Deferred) => deferred.resolve({ user }),
    closedCalls: 1,
    savedCalls: 1,
  },
];

describe.each(cases)("$name in-flight submission", ({ renderDialog, fill, submitName, settle, closedCalls, savedCalls }) => {
  beforeEach(() => {
    cleanup();
    authorisedRequest.mockReset();
    onClose.mockReset();
    onSaved.mockReset();
    mockUseAuth.mockReturnValue({ authorisedRequest });
  });

  it("ignores a second click while the request is in flight", async () => {
    const deferred = createDeferred<unknown>();
    authorisedRequest.mockReturnValue(deferred.promise);
    const interact = userEvent.setup();

    renderDialog();
    await fill(interact);

    const submit = screen.getByRole("button", { name: submitName });
    await interact.click(submit);
    await interact.click(submit);

    expect(authorisedRequest).toHaveBeenCalledTimes(1);
    expect(submit).toBeDisabled();

    settle(deferred);
    await waitFor(() => expect(submit).toBeEnabled());
    expect(onClose).toHaveBeenCalledTimes(closedCalls);
    expect(onSaved).toHaveBeenCalledTimes(savedCalls);
  });
});
