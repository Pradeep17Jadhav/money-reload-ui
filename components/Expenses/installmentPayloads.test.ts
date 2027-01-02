import { installmentPayloadsForMonth } from "@/components/Expenses/installmentPayloads";
import { CalculationType } from "@/types/Loan/CalculationTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";
import {
  Destination,
  InterestType,
  LoanStatus,
  LoanType,
  PaymentMode,
} from "@/types/FinanceTypes";
import type { Loan } from "@/types/FinanceTypes";

const loan = (overrides: Partial<Loan> = {}): Loan => ({
  id: "loan-1",
  deletedAt: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  title: "Home",
  lender: "HDFC",
  loanType: LoanType.HOME,
  principal: 10_000_000,
  interestRate: 8,
  interestType: InterestType.FIXED,
  startDate: "2026-01-01",
  endDate: null,
  emiAmount: 500_000,
  emiDay: 10,
  tenureMonths: 24,
  undisbursedAmount: null,
  loanCalculationId: null,
  status: LoanStatus.ACTIVE,
  purpose: null,
  reference: null,
  notes: null,
  ...overrides,
});

const savedCalculation = (
  overrides: Partial<SavedLoanCalculation> = {}
): SavedLoanCalculation => ({
  id: "calc-1",
  name: "Home plan",
  description: null,
  calculationType: CalculationType.HOME,
  currency: "INR",
  loan: {
    loanAmount: 100_000_000,
    rateOfInterest: 8,
    tenure: { years: 2, months: 0 },
    startMonth: "2026-01",
  },
  prepayments: [],
  monthChanges: [],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

describe("installmentPayloadsForMonth", () => {
  it("sends the link, the month and only the facts the loan cannot derive", () => {
    const payloads = installmentPayloadsForMonth([loan({ bankId: "bank-1" })], {}, "2026-03");

    expect(payloads).toEqual([
      {
        loanId: "loan-1",
        payload: {
          title: "Home EMI",
          date: "2026-03-10",
          loanId: "loan-1",
          paymentMode: PaymentMode.NACH,
          bankId: "bank-1",
          destination: Destination.BANK_ACCOUNT,
          isEssential: true,
          notes: "Auto-generated loan instalment for 2026-03.",
        },
      },
    ]);

    // A linked expense carries no amount, category or instalment type of its own; those are
    // resolved from the loan on every read, so sending them would be refused.
    expect(Object.keys(payloads[0].payload).sort()).toEqual(
      [
        "bankId",
        "date",
        "destination",
        "isEssential",
        "loanId",
        "notes",
        "paymentMode",
        "title",
      ].sort()
    );
    for (const forbidden of ["amount", "category", "installmentType"]) {
      expect(payloads[0].payload).not.toHaveProperty(forbidden);
    }
  });

  it("falls back to 'other' when the loan has no bank account, since NACH needs one", () => {
    const [entry] = installmentPayloadsForMonth([loan({ bankId: null })], {}, "2026-03");

    expect(entry.payload.paymentMode).toBe(PaymentMode.OTHER);
    expect(entry.payload).not.toHaveProperty("bankId");
  });

  it.each([
    [LoanStatus.ACTIVE, true],
    [LoanStatus.OVERDUE, true],
    [LoanStatus.CLOSED, false],
    [LoanStatus.PREPAID, false],
    [LoanStatus.FORECLOSED, false],
  ])("includes status %s only when the loan is still being paid", (status, expected) => {
    const payloads = installmentPayloadsForMonth(
      [loan({ status })],
      {},
      "2026-03"
    );

    expect(payloads.length === 1).toBe(expected);
  });

  it("skips a loan with no EMI day to debit", () => {
    expect(
      installmentPayloadsForMonth([loan({ emiDay: null })], {}, "2026-03")
    ).toEqual([]);
  });

  it.each([0, -500_000])("skips a stored loan with no positive EMI (%i)", (amount) => {
    expect(
      installmentPayloadsForMonth([loan({ emiAmount: amount })], {}, "2026-03")
    ).toEqual([]);
  });

  describe("stored loans", () => {
    it("starts at the loan's start month and stops after its end month", () => {
      const stored = loan({ startDate: "2026-04-01", endDate: "2026-06-30" });

      expect(installmentPayloadsForMonth([stored], {}, "2026-03")).toEqual([]);
      expect(installmentPayloadsForMonth([stored], {}, "2026-06")).toHaveLength(1);
      expect(installmentPayloadsForMonth([stored], {}, "2026-07")).toEqual([]);
    });

    it("clamps the EMI day to the real length of the month", () => {
      const onTheThirtyFirst = loan({ emiDay: 31, startDate: "2024-01-01" });

      expect(
        installmentPayloadsForMonth([onTheThirtyFirst], {}, "2026-02")[0].payload.date
      ).toBe("2026-02-28");
      expect(
        installmentPayloadsForMonth([onTheThirtyFirst], {}, "2024-02")[0].payload.date
      ).toBe("2024-02-29");
      expect(
        installmentPayloadsForMonth([loan({ emiDay: 30 })], {}, "2026-04")[0].payload
          .date
      ).toBe("2026-04-30");
    });
  });

  describe("imported loans", () => {
    const imported = loan({
      loanCalculationId: "calc-1",
      emiAmount: null,
      principal: null,
      interestRate: null,
      endDate: null,
    });

    it("reads the instalment from the saved calculation, not from the loan record", () => {
      const payloads = installmentPayloadsForMonth(
        [imported],
        { "calc-1": savedCalculation() },
        "2026-06"
      );

      expect(payloads).toHaveLength(1);
      expect(payloads[0].payload.date).toBe("2026-06-10");
      expect(payloads[0].payload.title).toBe("Home EMI");
    });

    it("has no instalment for a month outside the saved schedule", () => {
      const calculations = { "calc-1": savedCalculation() };

      expect(installmentPayloadsForMonth([imported], calculations, "2025-12")).toEqual(
        []
      );
      expect(installmentPayloadsForMonth([imported], calculations, "2027-12")).toHaveLength(
        1
      );
      expect(installmentPayloadsForMonth([imported], calculations, "2028-01")).toEqual(
        []
      );
    });

    it("skips a loan whose calculation has not been loaded", () => {
      expect(installmentPayloadsForMonth([imported], {}, "2026-06")).toEqual([]);
    });

    it("skips a month the calculation says has no instalment", () => {
      const zeroed = savedCalculation({
        monthChanges: [{ monthIndex: 5, emi: 0 }],
      });

      expect(installmentPayloadsForMonth([imported], { "calc-1": zeroed }, "2026-06")).toEqual(
        []
      );
    });

    it("still clamps the day from the loan, not from the calculation", () => {
      const onTheThirtyFirst = loan({ ...imported, emiDay: 31 });

      expect(
        installmentPayloadsForMonth(
          [onTheThirtyFirst],
          { "calc-1": savedCalculation() },
          "2026-02"
        )[0].payload.date
      ).toBe("2026-02-28");
    });
  });

  it("keeps one payload per loan, in loan order", () => {
    const second = loan({ id: "loan-2", title: "Car", emiDay: 5 });

    expect(
      installmentPayloadsForMonth(
        [second, loan(), loan({ status: LoanStatus.CLOSED })],
        {},
        "2026-03"
      ).map((entry) => entry.loanId)
    ).toEqual(["loan-2", "loan-1"]);
  });

  it("uses the month as given, independent of today's date", () => {
    // The month is the only clock this pure helper reads: dayjs() is never consulted.
    const older = loan({ startDate: "2020-01-01" });
    const payloads = installmentPayloadsForMonth([older], {}, "2020-01");

    expect(payloads[0].payload.date).toBe("2020-01-10");
    expect(payloads[0].payload.notes).toBe(
      "Auto-generated loan instalment for 2020-01."
    );
  });
});
