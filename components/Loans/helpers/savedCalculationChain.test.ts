import dayjs from "dayjs";
import {
  buildCalculationPayload,
  toCalculationDraft,
  toPaise,
} from "@/components/Common/LoanCalculator/helpers/calculationPayload";
import type { CalculationDraft } from "@/components/Common/LoanCalculator/helpers/calculationPayload";
import { calculateEmi } from "@/sdk/finance/amortisation";
import {
  projectLoanCalculation,
  projectLoanCalculationMonth,
} from "@/components/Loans/helpers/loanProjection";
import { installmentPayloadsForMonth } from "@/components/Expenses/installmentPayloads";
import { PrepaymentInterval } from "@/hooks/Loan/usePrepayments";
import {
  Destination,
  ExpenseCategory,
  InstallmentType,
  InterestType,
  LoanStatus,
  LoanType,
  PaymentMode,
} from "@/types/FinanceTypes";
import type { Expense, Loan } from "@/types/FinanceTypes";
import { LoanCalculatorType } from "@/types/ConfigTypes";
import { CalculationType } from "@/types/Loan/CalculationTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";

/**
 * One scenario, followed all the way from the calculator through the wire and back into the
 * linked expense. Every link is a pure seam — no React hook, no mocked arithmetic — so a figure
 * that drifts anywhere in the chain shows up here as a mismatch against the same scenario.
 */

const draft: CalculationDraft = {
  loanCalculatorType: LoanCalculatorType.HOME,
  currency: "INR",
  loanAmount: 1_000_000,
  roi: "8",
  tenure: { years: 2, months: 0, days: 0 },
  startMonth: dayjs("2026-01-01"),
  prepayments: [
    {
      id: 1,
      amount: 100_000,
      startDate: dayjs("2026-07-01"),
      interval: PrepaymentInterval.ONE_TIME,
    },
  ],
  overrides: {
    18: { disbursement: 50_000 },
    12: { emi: 50_000, roi: 8.5 },
  },
};

const labels = { name: "Home plan", description: "Step up in year two." };

const payload = buildCalculationPayload(draft, labels);

if (payload === null) {
  throw new Error("the fixture must be a saveable calculator type");
}

/** The API's response: the request body plus the server-owned fields. */
const saved: SavedLoanCalculation = {
  ...payload,
  id: "calc-1",
  createdAt: "2026-10-07T08:13:49.103Z",
  updatedAt: "2026-10-07T08:13:49.103Z",
  prepayments: payload.prepayments ?? [],
  monthChanges: payload.monthChanges ?? [],
};

const expense = (date: string): Expense => ({
  id: "expense-1",
  deletedAt: null,
  createdAt: "2027-01-15T00:00:00.000Z",
  updatedAt: "2027-01-15T00:00:00.000Z",
  title: "Home EMI",
  amount: null,
  date,
  category: null,
  installmentType: null,
  loanId: "loan-1",
  paymentMode: PaymentMode.NACH,
  bankId: null,
  cardId: null,
  destination: Destination.BANK_ACCOUNT,
  merchant: null,
  reason: null,
  reference: null,
  isEssential: true,
  notes: null,
});

const importedLoan: Loan = {
  id: "loan-1",
  deletedAt: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  title: "Home",
  lender: "HDFC",
  loanType: LoanType.HOME,
  principal: null,
  interestRate: null,
  interestType: InterestType.FIXED,
  startDate: "2026-01-01",
  endDate: null,
  emiAmount: null,
  emiDay: 10,
  tenureMonths: null,
  undisbursedAmount: null,
  loanCalculationId: "calc-1",
  status: LoanStatus.ACTIVE,
  purpose: null,
  reference: null,
  notes: null,
};

/**
 * `expenseAmountAtDate` in `useLinkedExpenseFigures.ts` is deliberately not exported — it lives
 * behind the hook — so the same two calls it makes are repeated here with no mocking: the clamped
 * read proves the month exists, then the exact read takes that month's instalment.
 */
const expenseAmountAtDate = (
  entry: Expense,
  loan: Loan,
  calculation: SavedLoanCalculation | undefined,
): number | null => {
  const isImported =
    typeof loan.loanCalculationId === "string" &&
    loan.loanCalculationId.length > 0;

  if (!isImported) {
    return loan.emiAmount !== null && loan.emiAmount > 0
      ? loan.emiAmount
      : null;
  }
  if (calculation === undefined) {
    return null;
  }

  const atMonth = dayjs(entry.date);

  return projectLoanCalculation(calculation, atMonth) === null
    ? null
    : (projectLoanCalculationMonth(calculation, atMonth)?.emi ?? null);
};

describe("the saved-calculation chain", () => {
  it("round-trips the calculator draft through the wire", () => {
    const restored = toCalculationDraft(saved);

    expect(restored.loanCalculatorType).toBe(LoanCalculatorType.HOME);
    expect(restored.loanAmount).toBe(1_000_000);
    expect(restored.roi).toBe("8");
    expect(restored.tenure).toEqual({ years: 2, months: 0, days: 0 });
    expect(restored.startMonth.format("YYYY-MM-DD")).toBe("2026-01-01");
    expect(restored.prepayments).toHaveLength(1);
    expect(restored.prepayments[0].amount).toBe(100_000);
    expect(restored.prepayments[0].startDate.format("YYYY-MM-DD")).toBe(
      "2026-07-01",
    );
    expect(restored.prepayments[0].interval).toBe(PrepaymentInterval.ONE_TIME);
    expect(restored.overrides).toEqual({
      12: { emi: 50_000, roi: 8.5 },
      18: { disbursement: 50_000 },
    });

    // Saving the restored draft produces exactly the bytes that were loaded.
    expect(buildCalculationPayload(restored, labels)).toEqual(payload);
  });

  it("projects the same instalment on both sides of the step-up", () => {
    const first = projectLoanCalculationMonth(saved, dayjs("2026-01-01"));
    const stepped = projectLoanCalculationMonth(saved, dayjs("2027-01-01"));

    expect(first).not.toBeNull();
    expect(stepped?.activeMonthIndex).toBe(12);
    expect(first?.emi).toBe(toPaise(calculateEmi(1_000_000, 8, 24)));
    expect(stepped?.emi).toBe(5_000_000);
    expect(stepped?.interestRate).toBe(8.5);
    expect(stepped?.emi).not.toBe(first?.emi);
  });

  it("resolves the linked expense at its own month from that same schedule", () => {
    const atStep = expenseAmountAtDate(
      expense("2027-01-15"),
      importedLoan,
      saved,
    );

    expect(atStep).toBe(
      projectLoanCalculationMonth(saved, dayjs("2027-01-01"))?.emi,
    );
    expect(atStep).toBe(5_000_000);

    // The month before the edit is not restated to today's — or to the edited — instalment.
    expect(
      expenseAmountAtDate(expense("2026-12-15"), importedLoan, saved),
    ).toBe(projectLoanCalculationMonth(saved, dayjs("2026-12-01"))?.emi);
    expect(
      expenseAmountAtDate(expense("2026-12-15"), importedLoan, saved),
    ).not.toBe(atStep);
  });

  it("resolves no expense amount for a month the schedule never had", () => {
    expect(
      expenseAmountAtDate(expense("2025-12-15"), importedLoan, saved),
    ).toBeNull();
    expect(
      expenseAmountAtDate(expense("2028-02-15"), importedLoan, saved),
    ).toBeNull();
  });

  it("gives the expense generator and the expense resolver the same month", () => {
    const payloads = installmentPayloadsForMonth(
      [importedLoan],
      { [saved.id]: saved },
      "2027-01",
    );

    expect(payloads).toHaveLength(1);
    expect(payloads[0].payload.date).toBe("2027-01-10");
    expect(payloads[0].loanId).toBe("loan-1");
    expect(dayjs(payloads[0].payload.date as string).format("YYYY-MM")).toBe(
      dayjs(expense("2027-01-15").date).format("YYYY-MM"),
    );
    expect(
      expenseAmountAtDate(expense("2027-01-15"), importedLoan, saved),
    ).toBe(5_000_000);
  });

  it("reads a stored loan's own EMI, without needing the calculation", () => {
    const stored = {
      ...importedLoan,
      loanCalculationId: null,
      emiAmount: 42_000,
    };

    expect(expenseAmountAtDate(expense("2027-01-15"), stored, saved)).toBe(
      42_000,
    );
    expect(
      expenseAmountAtDate(
        expense("2027-01-15"),
        { ...stored, emiAmount: null },
        saved,
      ),
    ).toBeNull();
  });

  it("uses the calculation type from the payload, not a guessed one", () => {
    expect(saved.calculationType).toBe(CalculationType.HOME);
    expect(saved.loan.loanAmount).toBe(100_000_000);
    expect(saved.description).toBe("Step up in year two.");
    expect(ExpenseCategory.INSTALLMENT).toBe("installment");
    expect(InstallmentType.HOME).toBe("home");
  });
});
