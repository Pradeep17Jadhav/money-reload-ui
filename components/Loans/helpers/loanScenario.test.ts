import { scenarioForLoan, scenarioFromLoan } from "@/components/Loans/helpers/loanScenario";
import { getCalculationsByIds } from "@/services/loan/calculations";
import { CalculationType } from "@/types/Loan/CalculationTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";
import type { Loan } from "@/types/FinanceTypes";

jest.mock("@/services/loan/calculations", () => ({
  getCalculationsByIds: jest.fn(),
}));

/** A loan as the list returns it: a recorded one unless a test names a calculation. */
const loan = (patch: Partial<Loan> = {}): Loan =>
  ({
    id: "loan-1",
    title: "Home loan",
    lender: "HDFC Bank",
    loanType: "home",
    principal: 5000000,
    interestRate: 8.5,
    interestType: "reducing_balance",
    startDate: "2024-03-05",
    endDate: null,
    emiAmount: null,
    emiDay: null,
    tenureMonths: 240,
    loanCalculationId: null,
    createdAt: "2024-03-05T00:00:00.000Z",
    updatedAt: "2024-03-05T00:00:00.000Z",
    ...patch,
  }) as unknown as Loan;

const savedCalculation: SavedLoanCalculation = {
  id: "calc-9",
  name: "Home",
  description: null,
  calculationType: CalculationType.HOME,
  currency: "INR",
  loan: { loanAmount: 5000000, rateOfInterest: 8.5, tenure: { years: 20, months: 0 }, startMonth: "2024-03" },
  prepayments: [],
  monthChanges: [],
  createdAt: "2024-03-05T00:00:00.000Z",
  updatedAt: "2024-03-05T00:00:00.000Z",
};

describe("scenarioFromLoan", () => {
  it("opens a loan recorded by hand on its terms, with no id so nothing is written back", () => {
    const scenario = scenarioFromLoan(loan());

    expect(scenario).toMatchObject({
      id: "",
      name: "Home loan",
      calculationType: CalculationType.HOME,
      currency: "INR",
      loan: {
        loanAmount: 5000000,
        rateOfInterest: 8.5,
        tenure: { years: 20, months: 0 },
        startMonth: "2024-03",
      },
      prepayments: [],
      monthChanges: [],
    });
  });

  it("reads the tenure from the dates when the record holds no tenure", () => {
    const scenario = scenarioFromLoan(
      loan({ tenureMonths: null, startDate: "2024-01-01", endDate: "2026-01-01" }),
    );

    expect(scenario?.loan.tenure).toEqual({ years: 2, months: 0 });
  });

  it("maps a vehicle loan to the car calculator and anything unknown to the home calculator", () => {
    expect(scenarioFromLoan(loan({ loanType: "vehicle" } as Partial<Loan>))?.calculationType).toBe(
      CalculationType.CAR,
    );
    expect(scenarioFromLoan(loan({ loanType: "education" } as Partial<Loan>))?.calculationType).toBe(
      CalculationType.HOME,
    );
  });

  it("returns null when the loan lacks an amount, a rate or a tenure", () => {
    expect(scenarioFromLoan(loan({ principal: null }))).toBeNull();
    expect(scenarioFromLoan(loan({ principal: 0 }))).toBeNull();
    expect(scenarioFromLoan(loan({ interestRate: null }))).toBeNull();
    expect(scenarioFromLoan(loan({ tenureMonths: null, endDate: null }))).toBeNull();
  });
});

describe("scenarioForLoan", () => {
  const request = jest.fn();

  beforeEach(() => {
    jest.mocked(getCalculationsByIds).mockReset();
    request.mockReset();
  });

  it("reads the saved calculation behind an imported loan, with its changes", async () => {
    jest.mocked(getCalculationsByIds).mockResolvedValue({ "calc-9": savedCalculation });

    const scenario = await scenarioForLoan(request, loan({ loanCalculationId: "calc-9" }));

    expect(getCalculationsByIds).toHaveBeenCalledWith(request, ["calc-9"]);
    expect(scenario).toBe(savedCalculation);
  });

  it("returns null when the saved calculation is no longer there", async () => {
    jest.mocked(getCalculationsByIds).mockResolvedValue({});

    expect(await scenarioForLoan(request, loan({ loanCalculationId: "gone" }))).toBeNull();
  });
});
