import { useEffect } from "react";
import { screen, waitFor } from "@testing-library/react";
import { renderPageWithProviders } from "@/tests/utils/renderPageWithProviders";
import { PrepaymentsProvider } from "@/contexts/loan/prepaymentsContext";
import {
  SavedCalculationsProvider,
  useSavedCalculationsProvider,
} from "@/contexts/loan/savedCalculationsContext";
import LoanCalculatorSummary from "@/components/Loan/LoanCalculatorSummary";
import { LoanCalculatorType } from "@/types/ConfigTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";
import CommonLoanCalculator from "./CommonLoanCalculator";

/*
 * The Loans page only opens a scenario for a signed-in visitor, and the saved-calculation list
 * clears a pending scenario while nobody is signed in.
 */
jest.mock("@/contexts/authContext", () => ({
  ...jest.requireActual("@/contexts/authContext"),
  useAuth: () => ({
    isSignedIn: true,
    authorisedRequest: jest.fn().mockResolvedValue({ items: [], meta: {} }),
  }),
}));

/** A saved home loan with a rate rise at month 18, as the Loans page opens it. */
const savedHomeLoan: SavedLoanCalculation = {
  id: "calc-1",
  name: "Home loan plan",
  description: null,
  calculationType: "HOME",
  currency: "INR",
  loan: {
    loanAmount: 500_000_000,
    rateOfInterest: 8,
    tenure: { years: 20, months: 0 },
    startMonth: "2026-10",
  },
  prepayments: [],
  monthChanges: [
    { monthIndex: 18, rateOfInterest: 9 },
    { monthIndex: 30, rateOfInterest: 9.5 },
    { monthIndex: 40, prepayment: 1_000_000 },
  ],
  createdAt: "2026-12-29T00:00:00.000Z",
  updatedAt: "2026-12-29T00:00:00.000Z",
} as SavedLoanCalculation;

/** Opens the scenario once, the way the Loans page hands one to the calculator. */
const OpenScenario = ({ scenario }: { scenario: SavedLoanCalculation }) => {
  const { applyCalculation } = useSavedCalculationsProvider();

  useEffect(() => {
    applyCalculation(scenario);
  }, [applyCalculation, scenario]);

  return null;
};

const renderOpened = () =>
  renderPageWithProviders(() => (
    <PrepaymentsProvider>
      <SavedCalculationsProvider>
        <OpenScenario scenario={savedHomeLoan} />
        <CommonLoanCalculator
          loanCalculatorType={LoanCalculatorType.HOME}
          Summary={LoanCalculatorSummary}
        />
      </SavedCalculationsProvider>
    </PrepaymentsProvider>
  ));

describe("opening a saved loan with month changes", () => {
  it("shows the saved rate change in the schedule", async () => {
    await renderOpened();

    // Month 18 is April 2028 from an October 2026 start, where the saved change is 9%.
    await waitFor(() => {
      expect(screen.getAllByText("9.00%").length).toBeGreaterThan(0);
      expect(screen.getAllByText("9.50%").length).toBeGreaterThan(0);
    });
  });
});
