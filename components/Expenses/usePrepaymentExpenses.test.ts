import { prepaymentsOfLoan } from "@/components/Expenses/usePrepaymentExpenses";
import { CalculationPrepaymentInterval, CalculationType } from "@/types/Loan/CalculationTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";
import type { Loan } from "@/types/FinanceTypes";

const LOAN = { id: "loan-1", title: "Home", loanType: "home", emiDay: 31 } as Loan;

const CALCULATION: SavedLoanCalculation = {
  id: "calc-1",
  name: "Plan",
  description: null,
  calculationType: CalculationType.HOME,
  currency: "INR",
  loan: { loanAmount: 200_000_000, rateOfInterest: 9, tenure: { years: 10, months: 0 }, startMonth: "2026-01" },
  prepayments: [
    { amount: 5_000_000, startMonth: "2026-02", interval: CalculationPrepaymentInterval.ANNUALLY },
  ],
  monthChanges: [],
  createdAt: "",
  updatedAt: "",
};

describe("prepaymentsOfLoan", () => {
  it("lists the prepayments made up to this month, on the instalment day", () => {
    const rows = prepaymentsOfLoan(LOAN, CALCULATION, "2027-03-01");

    expect(rows.map((row) => [row.date, row.amount, row.subtagId])).toEqual([
      ["2026-02-28", 5_000_000, "house"],
      ["2027-02-28", 5_000_000, "house"],
    ]);
  });

  it("keeps to the months asked for, and to none still to come", () => {
    expect(prepaymentsOfLoan(LOAN, CALCULATION, "2027-03-01", "2027-02-01", "2027-02-28")).toHaveLength(1);
    expect(prepaymentsOfLoan(LOAN, CALCULATION, "2027-01-31", "2027-02-01", "2027-02-28")).toHaveLength(0);
  });
});
