import { screen, within } from "@testing-library/react";
import { renderPageWithProviders } from "@/tests/utils/renderPageWithProviders";
import { PrepaymentsProvider } from "@/contexts/loan/prepaymentsContext";
import { SavedCalculationsProvider } from "@/contexts/loan/savedCalculationsContext";
import LoanCalculatorSummary from "@/components/Loan/LoanCalculatorSummary";
import { LoanCalculatorType } from "@/types/ConfigTypes";
import CommonLoanCalculator from "./CommonLoanCalculator";

/*
 * The real calculator with its providers, not a stub: the crash on a 0-year tenure only
 * shows up once the schedule and the summary are rendered together.
 */
const renderCalculator = () =>
  renderPageWithProviders(() => (
    <PrepaymentsProvider>
      <SavedCalculationsProvider>
        <CommonLoanCalculator
          loanCalculatorType={LoanCalculatorType.HOME}
          Summary={LoanCalculatorSummary}
        />
      </SavedCalculationsProvider>
    </PrepaymentsProvider>
  ));

describe("loan rate shortcuts", () => {
  it("offers a 5% shortcut alongside the others", async () => {
    await renderCalculator();

    const labels = ["5%", "6%", "7%", "8%", "9%", "10%"];
    for (const label of labels) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }
  });
});

describe("loan tenure selector", () => {
  it("offers 3 to 30 years and no zero-year option", async () => {
    await renderCalculator();

    const group = screen.getByRole("group", { name: /loan tenure/i });
    const chips = within(group)
      .getAllByRole("button")
      .map((button) => button.textContent);

    expect(chips).toEqual(["3Y", "5Y", "10Y", "15Y", "20Y", "25Y", "30Y"]);
  });

  it("keeps the page working when the tenure is cleared by hand", async () => {
    const { user } = await renderCalculator();

    const years = screen.getByLabelText(/loan tenure in years/i);
    await user.clear(years);
    await user.type(years, "0");

    expect(screen.getByText("Loan Details")).toBeInTheDocument();
  });
});
