import type { ComponentProps } from "react";
import { render, screen, within } from "@testing-library/react";
import LoanCalculatorSummary from "@/components/Loan/LoanCalculatorSummary";
import type { LoanChanges } from "@/sdk/finance/loanChanges";

jest.mock("@/contexts/currency", () => ({
  useCurrency: () => ({
    currency: "INR",
    formatAmount: (amount: number) => `₹${Math.round(amount)}`,
  }),
}));

jest.mock("@/components/Charts/ProgressChart", () => ({
  __esModule: true,
  default: () => null,
}));

const untouched: LoanChanges = {
  emi: { original: 22_244, current: 22_244, since: null },
  rate: { original: 12, current: 12, since: null },
  originalMonths: 60,
  actualMonths: 60,
  originalEnd: 203012,
  actualEnd: 203012,
  interestSaved: 0,
  prepaymentCount: 0,
  disbursed: 0,
  unpaidBalance: 0,
};

const edited: LoanChanges = {
  ...untouched,
  emi: { original: 22_244, current: 30_000, since: 202606 },
  actualMonths: 42,
  actualEnd: 202906,
  interestSaved: 90_000,
};

const renderSummary = (
  props: Partial<ComponentProps<typeof LoanCalculatorSummary>> = {},
) =>
  render(
    <LoanCalculatorSummary
      resultsReady
      isValidForm
      hasPrepayments={false}
      loanAmount={1_000_000}
      roi="12"
      totalPaid={1_334_667}
      principalPaid={1_000_000}
      interestPaid={334_667}
      prepayments={0}
      prepaymentSavings={0}
      timesMultiplied={1.33}
      emi={22_244}
      starts={202601}
      ends={203012}
      tenureMonths={60}
      changes={untouched}
      {...props}
    />,
  );

describe("LoanCalculatorSummary", () => {
  it("shows one EMI for a loan nobody changed", () => {
    renderSummary();

    expect(screen.getByText("Monthly EMI")).toBeInTheDocument();
    expect(screen.queryByTestId("previous-amount")).toBeNull();
    expect(screen.queryByTestId("loan-changes")).toBeNull();
  });

  it("leads with the latest EMI and strikes the original one through", () => {
    renderSummary({
      changes: edited,
      hasManualChanges: true,
      editedMonths: 1,
      ends: 202906,
    });

    expect(screen.getByText(/Monthly EMI from Jun/)).toBeInTheDocument();
    const original = screen.getByTestId("previous-amount");
    expect(original.tagName).toBe("DEL");
    expect(original).toHaveTextContent("Original EMI ₹22244");
    const changes = within(screen.getByTestId("loan-changes"));
    expect(changes.getByText("₹30000")).toBeInTheDocument();
    expect(changes.getByText("1 yr 6 mos shorter")).toBeInTheDocument();
    expect(changes.getByText("₹90000")).toBeInTheDocument();
  });

  it("warns when the latest EMI never pays the loan off", () => {
    renderSummary({
      changes: { ...edited, unpaidBalance: 500_000 },
      hasManualChanges: true,
      editedMonths: 1,
    });

    expect(screen.getByRole("status")).toHaveTextContent("₹500000");
    expect(screen.queryByText("New End Date")).toBeNull();
  });
});
