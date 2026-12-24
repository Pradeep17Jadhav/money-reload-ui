import { render, screen } from "@testing-library/react";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";

describe("DialogBanner", () => {
  it("renders the message as an alert with its testid", () => {
    render(<DialogBanner message="Could not save" testId="save-banner" />);

    expect(screen.getByRole("alert")).toHaveTextContent("Could not save");
    expect(screen.getByTestId("save-banner")).toBeInTheDocument();
  });

  it("renders nothing without a message", () => {
    render(<DialogBanner message={null} testId="save-banner" />);

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("keeps the warning severity", () => {
    render(<DialogBanner message="Check the figures" severity="warning" />);

    expect(screen.getByRole("alert")).toHaveAttribute("data-tone", "warning");
  });
});
