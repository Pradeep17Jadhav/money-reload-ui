import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ConfirmDialog from "./ConfirmDialog";

describe("ConfirmDialog", () => {
  it("shows the question and reports each choice", async () => {
    const user = userEvent.setup();
    const onCancel = jest.fn();
    const onConfirm = jest.fn();
    render(
      <ConfirmDialog
        open
        title="Delete contact"
        message="This contact will be removed."
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    );

    expect(screen.getByText("Delete contact")).toBeInTheDocument();
    expect(screen.getByTestId("delete-confirm-body")).toHaveTextContent(
      "This contact will be removed.",
    );

    await user.click(screen.getByTestId("delete-cancel"));
    await user.click(screen.getByTestId("delete-confirm"));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("disables both buttons while busy", () => {
    render(
      <ConfirmDialog
        open
        busy
        title="Delete"
        message="Sure?"
        onCancel={jest.fn()}
        onConfirm={jest.fn()}
      />,
    );

    expect(screen.getByTestId("delete-cancel")).toBeDisabled();
    expect(screen.getByTestId("delete-confirm")).toBeDisabled();
  });
});
