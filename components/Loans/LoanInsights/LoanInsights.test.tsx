import { fireEvent, render, screen, within } from "@testing-library/react";
import LoanInsights from "@/components/Loans/LoanInsights/LoanInsights";
import type { ResolvedLoan } from "@/components/Loans/useImportedLoanFigures";
import { CalculationType } from "@/types/Loan/CalculationTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";
import type { Loan } from "@/types/FinanceTypes";

/*
 * jsdom cannot draw uireload's charts, so each one stands in as a labelled box. What is tested
 * here is which charts are drawn, with what they are labelled, and the words around them.
 */
jest.mock("uireload/components/line-chart", () => ({
  LineChart: ({ label }: { label: string }) => <div data-testid="line-chart">{label}</div>,
}));
jest.mock("uireload/components/pie-chart", () => ({
  PieChart: ({ label }: { label: string }) => <div data-testid="pie-chart">{label}</div>,
}));
jest.mock("uireload/components/bar-chart", () => ({
  BarChart: ({ label }: { label: string }) => <div data-testid="bar-chart">{label}</div>,
}));

const calculation = (id: string, monthChanges: SavedLoanCalculation["monthChanges"] = []): SavedLoanCalculation => ({
  id,
  name: `Calculation ${id}`,
  description: null,
  calculationType: CalculationType.HOME,
  currency: "INR",
  loan: { loanAmount: 1000000, rateOfInterest: 12, tenure: { years: 1, months: 0 }, startMonth: "2025-01" },
  prepayments: [],
  monthChanges,
  createdAt: "2025-01-01T00:00:00.000Z",
  updatedAt: "2025-01-01T00:00:00.000Z",
});

/** A loan as the page holds it. `calculationId` makes it an imported loan. */
const loan = (id: string, title: string, patch: Partial<Loan> = {}): Loan =>
  ({
    id,
    title,
    lender: "HDFC Bank",
    loanType: "home",
    principal: 1000000,
    interestRate: 12,
    interestType: "reducing_balance",
    startDate: "2025-01-01",
    endDate: null,
    emiAmount: 8885,
    emiDay: null,
    tenureMonths: 12,
    loanCalculationId: null,
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2025-01-01T00:00:00.000Z",
    ...patch,
  }) as unknown as Loan;

const changed = loan("loan-a", "Car loan", { loanCalculationId: "calc-a", emiAmount: null });
const recorded = loan("loan-b", "Old loan");
const plain = loan("loan-c", "Savings loan", { loanCalculationId: "calc-c", emiAmount: null });

const calculations: Record<string, SavedLoanCalculation> = {
  "calc-a": calculation("calc-a", [{ monthIndex: 6, rateOfInterest: 10 }]),
  "calc-c": calculation("calc-c"),
};

const figuresFor = (item: Loan): ResolvedLoan => ({
  principal: item.principal,
  interestRate: item.interestRate,
  emiAmount: item.emiAmount,
  tenureMonths: item.tenureMonths,
  startDate: item.startDate,
  endDate: null,
  activeMonth: null,
  isImported: item.loanCalculationId !== null,
});

const calculationFor = (item: Loan) =>
  (item.loanCalculationId && calculations[item.loanCalculationId]) || null;

const renderInsights = (
  loans: Loan[],
  onOpenCalculator = jest.fn(),
  onDownloadPdf = jest.fn(async () => undefined),
) => {
  render(
    <LoanInsights
      loans={loans}
      figuresFor={figuresFor}
      calculationFor={calculationFor}
      isResolving={false}
      onOpenCalculator={onOpenCalculator}
      scenarioFor={calculationFor}
      onDownloadPdf={onDownloadPdf}
    />,
  );

  return { onOpenCalculator, onDownloadPdf };
};

describe("LoanInsights", () => {
  it("shows nothing when the page has no loans", () => {
    const { container } = render(
      <LoanInsights
        loans={[]}
        figuresFor={figuresFor}
        calculationFor={calculationFor}
        isResolving={false}
        onOpenCalculator={jest.fn()}
        scenarioFor={calculationFor}
        onDownloadPdf={jest.fn(async () => undefined)}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("draws the balance and the principal split from saved calculations, and the EMI for every loan", () => {
    renderInsights([changed, recorded, plain]);

    expect(screen.getByTestId("line-chart")).toHaveTextContent("Balance still owed");
    expect(screen.getByTestId("pie-chart")).toHaveTextContent("Principal and interest");
    // The recorded loan has an EMI, so the EMI chart covers it too.
    expect(screen.getByTestId("bar-chart")).toHaveTextContent("Monthly EMI by loan");
  });

  it("says what changed in a loan, from the month it changed", () => {
    renderInsights([changed]);

    const card = screen.getByTestId("loan-change-card-loan-a");
    expect(within(card).getByText("Rate changes")).toBeInTheDocument();
    expect(within(card).getByText(/from Jul 2025/)).toBeInTheDocument();
  });

  it("gives a loan with no change a clean line saying so, rather than an empty box", () => {
    renderInsights([plain]);

    expect(screen.getByTestId("loan-no-changes")).toHaveTextContent(
      "No changes. This loan runs on its original terms.",
    );
  });

  it("says a loan recorded by hand has no change history to show", () => {
    renderInsights([recorded]);

    expect(screen.getByTestId("loan-change-card-loan-b")).toHaveTextContent("Recorded by hand");
  });

  it("saves the amortisation PDF of the loan whose button is pressed", () => {
    const { onDownloadPdf } = renderInsights([changed, plain]);

    fireEvent.click(screen.getByTestId("loan-pdf-loan-a"));

    expect(onDownloadPdf).toHaveBeenCalledWith(changed);
    expect(onDownloadPdf).toHaveBeenCalledTimes(1);
  });

  it("leaves out the PDF button for a loan with no schedule to print", () => {
    // A loan recorded by hand with no terms to schedule: nothing to print, so no button.
    const bare = loan("loan-d", "Bare loan", { principal: null, interestRate: null, tenureMonths: null, endDate: null });
    renderInsights([bare]);

    expect(screen.queryByTestId("loan-pdf-loan-d")).toBeNull();
  });

  it("opens the loan in the calculator when its button is pressed", () => {
    const { onOpenCalculator } = renderInsights([changed]);

    fireEvent.click(screen.getByTestId("loan-open-calculator-loan-a"));

    expect(onOpenCalculator).toHaveBeenCalledWith(changed);
  });
});
