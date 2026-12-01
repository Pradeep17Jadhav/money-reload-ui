import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import AppDialog from "@/components/Common/AppDialog/AppDialog";

const renderDialog = (props: Partial<React.ComponentProps<typeof AppDialog>> = {}) =>
  render(
    <AppDialog open onClose={jest.fn()} testId="app-dialog" {...props}>
      <DialogTitle>Edit record</DialogTitle>
      <DialogContent>Body copy</DialogContent>
      <DialogActions>
        <button type="button">Cancel</button>
      </DialogActions>
    </AppDialog>
  );

describe("AppDialog", () => {
  it("keeps the title as the dialog's accessible name and renders its slots", () => {
    renderDialog();

    const dialog = screen.getByRole("dialog", { name: "Edit record" });
    expect(dialog).toHaveTextContent("Body copy");
    expect(dialog).toHaveTextContent("Cancel");
    expect(screen.getByTestId("app-dialog")).toBeInTheDocument();
  });

  it("relies on the footer action for dismissal while the request is not running", () => {
    renderDialog();

    expect(screen.getByText("Cancel")).toBeInTheDocument();
  });

  it("hides dismissal and marks the dialog busy while saving", () => {
    renderDialog({ busy: true });

    expect(screen.getByRole("dialog")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
  });

  it("does not offer a close button when there is no dismissal handler", () => {
    renderDialog({ onClose: undefined });

    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
  });
});
