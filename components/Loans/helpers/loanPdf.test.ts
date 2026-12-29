import { changeDetailRows, downloadLoanAmortisation } from "@/components/Loans/helpers/loanPdf";
import { summariseLoanChanges } from "@/components/Loans/helpers/loanInsights";
import { generatePDF } from "@/components/Common/LoanCalculator/helpers/pdfGenerator";
import { AmortisationTableFrequency } from "@/types/Loan/LoanTypes";
import { CalculationPrepaymentInterval, CalculationType } from "@/types/Loan/CalculationTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";

jest.mock("@/components/Common/LoanCalculator/helpers/pdfGenerator", () => ({
  generatePDF: jest.fn(),
}));

/** Rupees written plainly, so the expected text reads without a currency symbol. */
const formatAmount = (rupees: number) => `Rs ${rupees}`;

const scenario = (patch: Partial<SavedLoanCalculation> = {}): SavedLoanCalculation => ({
  id: "calc-1",
  name: "Car loan",
  description: null,
  calculationType: CalculationType.CAR,
  currency: "INR",
  loan: { loanAmount: 1000000, rateOfInterest: 12, tenure: { years: 1, months: 0 }, startMonth: "2025-01" },
  prepayments: [],
  monthChanges: [],
  createdAt: "2025-01-01T00:00:00.000Z",
  updatedAt: "2025-01-01T00:00:00.000Z",
  ...patch,
});

describe("changeDetailRows", () => {
  it("writes nothing for a loan left on its original terms", () => {
    const summary = summariseLoanChanges(scenario());

    expect(summary && changeDetailRows(summary, formatAmount)).toEqual([]);
  });

  it("writes each rate change, EMI change, prepayment and the interest effect in words", () => {
    const summary = summariseLoanChanges(
      scenario({
        monthChanges: [
          { monthIndex: 6, rateOfInterest: 10 },
          { monthIndex: 3, emi: 150000 },
        ],
        prepayments: [
          { amount: 100000, startMonth: "2025-02", interval: CalculationPrepaymentInterval.ONE_TIME },
        ],
      }),
    );

    const rows = summary ? changeDetailRows(summary, formatAmount) : [];

    expect(rows).toContainEqual(["Rate change", "12% to 10% from Jul 2025"]);
    expect(rows.some(([label, value]) => label === "EMI change" && value.endsWith("from Apr 2025"))).toBe(true);
    expect(rows).toContainEqual(["Prepayments", "1 month, Rs 1000 in total"]);
    expect(rows).toContainEqual(["Interest effect", expect.stringMatching(/^Saves /)]);
  });
});

describe("downloadLoanAmortisation", () => {
  beforeEach(() => {
    jest.mocked(generatePDF).mockReset();
    jest.mocked(generatePDF).mockResolvedValue(undefined);
  });

  it("prints the calculator's own schedule, with the changes written out", async () => {
    await downloadLoanAmortisation(
      scenario({ monthChanges: [{ monthIndex: 6, rateOfInterest: 10 }] }),
      "Car loan",
      formatAmount,
    );

    expect(generatePDF).toHaveBeenCalledTimes(1);
    const [rows, loanData, frequency, , options] = jest.mocked(generatePDF).mock.calls[0] ?? [];

    expect(frequency).toBe(AmortisationTableFrequency.Monthly);
    expect(rows?.length).toBe(12);
    expect(loanData).toMatchObject({
      loanAmount: 10000,
      rateOfInterest: 12,
      tenureMonths: 12,
      tenureWithPrepaymentMonths: 12,
      monthYear: 202501,
      // A rate change turns the prepayment columns on, as it does on the calculator.
      hasPrepayments: true,
    });
    expect(options).toEqual({
      fileName: "car-loan-amortisation.pdf",
      details: [
        ["Rate change", "12% to 10% from Jul 2025"],
        ["Interest effect", expect.any(String)],
      ],
    });
  });

  it("prints the yearly table when that is asked for", async () => {
    await downloadLoanAmortisation(scenario(), "Car loan", formatAmount, AmortisationTableFrequency.Yearly);

    const [rows, , frequency] = jest.mocked(generatePDF).mock.calls[0] ?? [];

    // A twelve-month loan from January 2025 is one calendar year, so one yearly row.
    expect(frequency).toBe(AmortisationTableFrequency.Yearly);
    expect(rows?.length).toBe(1);
  });

  it("prints a loan left on its terms without a list of changes, and without prepayment columns", async () => {
    await downloadLoanAmortisation(scenario(), "Car loan", formatAmount);

    const [, loanData, , , options] = jest.mocked(generatePDF).mock.calls[0] ?? [];

    expect(loanData).toMatchObject({ hasPrepayments: false });
    expect(options?.details).toEqual([]);
  });

  it("refuses a scenario that has no schedule, and prints nothing", async () => {
    await expect(
      downloadLoanAmortisation(
        scenario({ loan: { loanAmount: 0, rateOfInterest: 12, tenure: { years: 1, months: 0 }, startMonth: "2025-01" } }),
        "Empty",
        formatAmount,
      ),
    ).rejects.toThrow("This loan has no schedule to print.");
    expect(generatePDF).not.toHaveBeenCalled();
  });
});
