import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EditProfileDialog from "@/components/Profile/EditProfileDialog/EditProfileDialog";
import { useAuth } from "@/contexts/authContext";
import { createApiError, createAuthUser, createDeferred } from "@/tests/factories/authFactories";

jest.mock("@/contexts/authContext", () => ({
  useAuth: jest.fn(),
}));

const mockUseAuth = useAuth as unknown as jest.Mock;
const authorisedRequest = jest.fn();
const onClose = jest.fn();
const onSaved = jest.fn();

const user = createAuthUser();

const renderDialog = () => {
  const interact = userEvent.setup();

  render(
    <EditProfileDialog open user={user} onClose={onClose} onSaved={onSaved} />
  );

  return interact;
};

describe("EditProfileDialog", () => {
  beforeEach(() => {
    cleanup();
    authorisedRequest.mockReset();
    onClose.mockReset();
    onSaved.mockResolvedValue(undefined);
    mockUseAuth.mockReturnValue({ authorisedRequest });
  });

  it("prefills every editable field from the account", () => {
    renderDialog();

    expect(screen.getByLabelText("username")).toHaveValue("probe1");
    expect(screen.getByLabelText("email")).toHaveValue("probe1@example.com");
    expect(screen.getByLabelText("first name")).toHaveValue("Probe");
    expect(screen.getByLabelText("last name")).toHaveValue("One");
    expect(screen.getByRole("combobox", { name: "country" })).toHaveTextContent("India");
    expect(screen.getByRole("combobox", { name: "gender" })).toHaveTextContent("Other");
  });

  it("keeps submit disabled until the values satisfy the registration rules", async () => {
    const interact = renderDialog();
    const username = screen.getByLabelText("username");

    await interact.clear(username);
    expect(screen.getByRole("button", { name: "save profile" })).toBeDisabled();
    expect(await screen.findByText(/enter a username/i)).toBeInTheDocument();

    await interact.type(username, "new.name_1");
    expect(screen.getByRole("button", { name: "save profile" })).toBeEnabled();
  });

  it("sends a normalised payload and shows a success snackbar", async () => {
    authorisedRequest.mockResolvedValue({ user });
    const interact = renderDialog();

    await interact.clear(screen.getByLabelText("username"));
    await interact.type(screen.getByLabelText("username"), "  New.Name_1  ");
    await interact.clear(screen.getByLabelText("email"));
    await interact.type(screen.getByLabelText("email"), "  New@Example.COM  ");
    await interact.click(screen.getByRole("button", { name: "save profile" }));

    await waitFor(() => {
      expect(authorisedRequest).toHaveBeenCalledWith("/auth/me", {
        method: "PATCH",
        body: expect.objectContaining({
          username: "New.Name_1",
          email: "New@Example.COM",
        }),
      });
    });
    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("Profile updated.")).toBeInTheDocument();
  });

  it("shows a server field error on the right input", async () => {
    authorisedRequest.mockRejectedValue(
      createApiError("email_taken", {
        details: [{ field: "email", code: "field_invalid", message: "That email is taken." }],
      })
    );
    const interact = renderDialog();

    await interact.click(screen.getByRole("button", { name: "save profile" }));

    expect(await screen.findByText("That email is taken.")).toBeInTheDocument();
    expect(screen.getByLabelText("email")).toHaveAttribute("aria-invalid", "true");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("ignores a second click while the request is in flight", async () => {
    const deferred = createDeferred<unknown>();
    authorisedRequest.mockReturnValue(deferred.promise);
    const interact = renderDialog();
    const submit = screen.getByRole("button", { name: "save profile" });

    await interact.click(submit);
    await interact.click(submit);

    expect(authorisedRequest).toHaveBeenCalledTimes(1);
    expect(submit).toBeDisabled();

    deferred.resolve({ user });
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });
});
