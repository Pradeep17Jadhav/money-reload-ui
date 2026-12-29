import { render, screen, waitFor } from "@testing-library/react";
import LoanCalculatorWithSavedCalculations from "@/components/Loan/LoanCalculatorWithSavedCalculations/LoanCalculatorWithSavedCalculations";
import { SavedCalculationsProvider } from "@/contexts/loan/savedCalculationsContext";
import { ApiError } from "@/services/apiClient";
import { createLoan, updateLoan } from "@/services/finance/records";
import { createCalculation, getCalculationsByIds, listCalculations, updateCalculation } from "@/services/loan/calculations";
import { CalculationType } from "@/types/Loan/CalculationTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";
import type { Loan } from "@/types/FinanceTypes";

const mockAuth = {
  isSignedIn: true,
  authorisedRequest: jest.fn(),
};

jest.mock("@/contexts/authContext", () => ({
  useAuth: () => mockAuth,
}));

/** The single-loan read answers `{ loan }`, as the server sends it. */
const mockLoanRead = (loan: Loan) => {
  mockAuth.authorisedRequest.mockResolvedValue({ loan });
};

const mockLoanReadError = (error: unknown) => {
  mockAuth.authorisedRequest.mockRejectedValue(error);
};

jest.mock("@/services/finance/records", () => ({
  createLoan: jest.fn(),
  updateLoan: jest.fn(),
}));

jest.mock("@/services/loan/calculations", () => ({
  listCalculations: jest.fn(),
  getCalculationsByIds: jest.fn(),
  createCalculation: jest.fn(),
  updateCalculation: jest.fn(),
}));

jest.mock("@/components/Loan/SavedCalculationsSelect/SavedCalculationsSelect", () => ({
  __esModule: true,
  default: () => null,
}));

/*
 * The calculator itself is not under test here. The stand-in shows which scenario the wrapper
 * handed over, which is what the wrapper is responsible for.
 */
jest.mock("@/components/Common/LoanCalculator/CommonLoanCalculator/CommonLoanCalculator", () => ({
  __esModule: true,
  default: function StubCalculator() {
    const { useSavedCalculationsProvider } = jest.requireActual("@/contexts/loan/savedCalculationsContext");
    const { pendingCalculation } = useSavedCalculationsProvider();

    return <div data-testid="stub-calculator">{pendingCalculation?.name ?? "no scenario"}</div>;
  },
}));

const savedCalculation: SavedLoanCalculation = {
  id: "calc-9",
  name: "Home calculation",
  description: null,
  calculationType: CalculationType.HOME,
  currency: "INR",
  loan: { loanAmount: 5000000, rateOfInterest: 8.5, tenure: { years: 20, months: 0 }, startMonth: "2024-03" },
  prepayments: [],
  monthChanges: [{ monthIndex: 12, rateOfInterest: 8 }],
  createdAt: "2024-03-05T00:00:00.000Z",
  updatedAt: "2024-03-05T00:00:00.000Z",
};

const importedLoan = {
  id: "loan-1",
  title: "Home loan",
  lender: "HDFC Bank",
  loanType: "home",
  principal: null,
  interestRate: null,
  startDate: "2024-03-01",
  endDate: null,
  tenureMonths: null,
  loanCalculationId: "calc-9",
} as unknown as Loan;

const recordedLoan = {
  ...importedLoan,
  id: "loan-2",
  title: "Recorded loan",
  principal: 2000000,
  interestRate: 9,
  tenureMonths: 120,
  loanCalculationId: null,
} as unknown as Loan;

const renderPage = () =>
  render(
    <SavedCalculationsProvider>
      <LoanCalculatorWithSavedCalculations subtitle="Loan calculator" />
    </SavedCalculationsProvider>,
  );

const addressWith = (search: string) => {
  window.history.replaceState(null, "", `/loan-emi-calculator${search}`);
};

describe("LoanCalculatorWithSavedCalculations: opening a loan", () => {
  beforeEach(() => {
    mockAuth.authorisedRequest.mockReset();
    jest.mocked(getCalculationsByIds).mockReset();
    jest.mocked(listCalculations).mockResolvedValue({ items: [], meta: { page: 1, limit: 100, total: 0, totalPages: 1 } } as never);
    jest.mocked(createCalculation).mockReset();
    jest.mocked(updateCalculation).mockReset();
    jest.mocked(createLoan).mockReset();
    jest.mocked(updateLoan).mockReset();
    mockAuth.isSignedIn = true;
    addressWith("");
  });

  it("fills the calculator from an imported loan's saved calculation and drops the id from the address", async () => {
    addressWith("?loan=loan-1");
    mockLoanRead(importedLoan);
    jest.mocked(getCalculationsByIds).mockResolvedValue({ "calc-9": savedCalculation });

    renderPage();

    expect(await screen.findByTestId("loan-opened")).toHaveTextContent("Home loan");
    expect(screen.getByTestId("stub-calculator")).toHaveTextContent("Home calculation");
    expect(mockAuth.authorisedRequest).toHaveBeenCalledWith("/loans/loan-1");
    expect(window.location.search).toBe("");
  });

  it("opens a loan recorded by hand on its own terms", async () => {
    addressWith("?loan=loan-2");
    mockLoanRead(recordedLoan);

    renderPage();

    expect(await screen.findByTestId("loan-opened")).toHaveTextContent("Recorded loan");
    expect(screen.getByTestId("stub-calculator")).toHaveTextContent("Recorded loan");
  });

  it("says so when the loan does not exist, and leaves the calculator alone", async () => {
    addressWith("?loan=missing");
    mockLoanReadError(
      new ApiError({ code: "not_found" as never, message: "Not found", status: 404 }),
    );

    renderPage();

    expect(await screen.findByTestId("loan-open-error")).toHaveTextContent(
      "That loan could not be found. It may have been deleted.",
    );
    expect(screen.getByTestId("stub-calculator")).toHaveTextContent("no scenario");
  });

  it("asks a signed-out visitor to sign in, and reads nothing", async () => {
    addressWith("?loan=loan-1");
    mockAuth.isSignedIn = false;

    renderPage();

    expect(await screen.findByTestId("loan-open-error")).toHaveTextContent(
      "Sign in to open a saved loan in the calculator.",
    );
    expect(mockAuth.authorisedRequest).not.toHaveBeenCalled();
  });

  it("does nothing without a loan in the address", async () => {
    renderPage();

    await waitFor(() => expect(listCalculations).toHaveBeenCalled());
    expect(screen.queryByTestId("loan-opened")).toBeNull();
    expect(screen.queryByTestId("loan-open-error")).toBeNull();
    expect(mockAuth.authorisedRequest).not.toHaveBeenCalled();
  });

  it("only reads the loan and its calculation: nothing is created or changed", async () => {
    addressWith("?loan=loan-1");
    mockLoanRead(importedLoan);
    jest.mocked(getCalculationsByIds).mockResolvedValue({ "calc-9": savedCalculation });

    renderPage();
    await screen.findByTestId("loan-opened");

    expect(createCalculation).not.toHaveBeenCalled();
    expect(updateCalculation).not.toHaveBeenCalled();
    expect(createLoan).not.toHaveBeenCalled();
    expect(updateLoan).not.toHaveBeenCalled();
  });
});
