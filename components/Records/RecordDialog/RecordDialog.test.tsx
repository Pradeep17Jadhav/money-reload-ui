import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import RecordDialog from "@/components/Records/RecordDialog/RecordDialog";

const baseProps = {
  open: true,
  title: "Add expense",
  banner: null,
  isSubmitting: false,
  submitLabel: "Save expense",
  onClose: jest.fn(),
  onSubmit: jest.fn(),
};

describe("RecordDialog", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("keeps the title, body, cancel and submit contract", async () => {
    const user = userEvent.setup();

    render(
      <RecordDialog {...baseProps}>
        <form id="record-form">
          <label htmlFor="record-title">Title</label>
          <input id="record-title" />
        </form>
      </RecordDialog>
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Add expense");
    expect(screen.getByTestId("record-dialog-body")).toHaveTextContent("Title");
    expect(dialog).toHaveAttribute("aria-labelledby");

    const cancel = screen.getByRole("button", { name: "Cancel" });
    const submit = screen.getByRole("button", { name: /Save expense/ });
    expect(submit).toHaveAttribute("form", "record-form");

    await user.click(cancel);
    expect(baseProps.onClose).toHaveBeenCalledTimes(1);
    await user.click(submit);
    expect(baseProps.onSubmit).toHaveBeenCalledTimes(1);
  });

  it("disables both actions and shows a spinner while submitting", () => {
    render(
      <RecordDialog {...baseProps} isSubmitting banner="Could not save">
        <div>Body</div>
      </RecordDialog>
    );

    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Save expense/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Save expense/ })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Could not save");
  });
});
