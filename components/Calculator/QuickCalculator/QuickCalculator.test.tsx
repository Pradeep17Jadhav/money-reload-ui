import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import QuickCalculator from "./QuickCalculator";

jest.mock("@/contexts/currency", () => ({
  useCurrency: () => ({
    currency: "INR",
    currencySymbol: "₹",
    locale: "en-IN",
    isINR: true,
    formatAmount: (amount: number) => `₹${Math.round(amount).toLocaleString("en-IN")}`,
  }),
}));

// Charts measure their container; jsdom has no layout, so they are stubbed.
jest.mock("@/components/Calculator/Growth/SeriesChart", () => ({
  __esModule: true,
  default: () => <div data-testid="series-chart" />,
}));
jest.mock("@/components/Charts/ProgressChart", () => ({
  __esModule: true,
  default: () => <div data-testid="progress-chart" />,
}));

describe("QuickCalculator", () => {
  it("renders the form and live results from the defaults", () => {
    render(<QuickCalculator id="ppf" />);

    expect(screen.getByText("Your PPF account")).toBeInTheDocument();
    expect(screen.getByText("Maturity value")).toBeInTheDocument();
    expect(screen.getAllByText("₹40,68,209").length).toBeGreaterThan(0);
    expect(screen.getByTestId("series-chart")).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
  });

  it("recomputes as a field changes", () => {
    render(<QuickCalculator id="ppf" />);

    fireEvent.change(screen.getByLabelText("Yearly investment"), {
      target: { value: "1,00,000" },
    });

    expect(screen.getAllByText("₹27,12,139").length).toBeGreaterThan(0);
  });

  it("explains an out-of-range value instead of showing results", () => {
    render(<QuickCalculator id="ppf" />);

    fireEvent.change(screen.getByLabelText("Yearly investment"), {
      target: { value: "100" },
    });

    expect(screen.getByRole("status")).toHaveTextContent(
      "Yearly investment should be between 500 and 1,50,000.",
    );
    expect(screen.queryByText("Maturity value")).not.toBeInTheDocument();
  });

  it("switches a choice field", async () => {
    const user = userEvent.setup();
    render(<QuickCalculator id="gst" />);

    expect(screen.getByText("Price including GST")).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Including GST" }));
    expect(screen.getByText("Price before GST")).toBeInTheDocument();
  });

  it("shows a non-money headline as text", () => {
    render(<QuickCalculator id="cagr" />);

    expect(screen.getByText("CAGR")).toBeInTheDocument();
    expect(screen.getByText("20.11%")).toBeInTheDocument();
  });
});
