import { render, screen } from "@testing-library/react";
import CalculatorBannerItem from "@/components/CalculatorBannerItem/CalculatorBannerItem";

const Icon = () => <svg data-testid="tile-icon" />;

describe("CalculatorBannerItem", () => {
  it("keeps its destination, label, description and icon", () => {
    const { container } = render(
      <CalculatorBannerItem
        icon={Icon}
        label="SIP Calculator"
        path="/sip-calculator"
        description="Plan monthly investments"
        className="tile-class"
      />,
    );

    expect(
      screen.getByRole("link", { name: "SIP Calculator" }),
    ).toHaveAttribute("href", "/sip-calculator");
    expect(screen.getByText("Plan monthly investments")).toBeInTheDocument();
    expect(screen.getByTestId("tile-icon")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(container.firstChild).toHaveClass("tile-class");
  });

  it("omits the description slot when no copy is supplied", () => {
    render(
      <CalculatorBannerItem
        icon={Icon}
        label="FD Calculator"
        path="/fd-calculator"
      />,
    );

    expect(
      screen.getByRole("link", { name: "FD Calculator" }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Plan monthly/)).not.toBeInTheDocument();
  });
});
