import { act, renderHook } from "@testing-library/react";
import {
  resolveLoanTerms,
  useLoanCalculator,
} from "@/hooks/Loan/useLoanCalculator";
import { calculateEmi } from "@/sdk/finance/loan";
import { LoanCalculatorType } from "@/types/ConfigTypes";

jest.mock("@/contexts/currency", () => ({
  useCurrency: () => ({ currency: "INR", isINR: true, setCurrency: jest.fn() }),
}));

jest.mock("@/helpers/analytics", () => ({
  trackCalculateEvent: jest.fn(),
}));

const tenure = (years: number, months = 0) => ({ years, months, days: 0 });

describe("resolveLoanTerms", () => {
  it("passes the inputs straight through when solving for the EMI", () => {
    const result = resolveLoanTerms({
      solveFor: "emi",
      loanAmount: 1_000_000,
      roi: "9",
      tenure: tenure(10),
      emiInput: 0,
    });

    expect(result).toEqual({ roi: "9", tenure: tenure(10), error: null });
  });

  it("solves the tenure from the EMI and rounds it up to whole months", () => {
    const emi = calculateEmi(1_000_000, 9, 120);
    const result = resolveLoanTerms({
      solveFor: "tenure",
      loanAmount: 1_000_000,
      roi: "9",
      tenure: tenure(0),
      emiInput: Math.round(emi),
    });

    expect(result.error).toBeNull();
    expect(result.tenure).toEqual(tenure(10));
    expect(result.fixedEmi).toBe(Math.round(emi));
    expect(result.exactMonths).toBeCloseTo(120, 0);
  });

  it("reports an EMI that can never repay the loan", () => {
    const result = resolveLoanTerms({
      solveFor: "tenure",
      loanAmount: 1_000_000,
      roi: "12",
      tenure: tenure(0),
      // Interest alone is ₹10,000 a month.
      emiInput: 9_000,
    });

    expect(result.error).toBe("emi_too_low");
  });

  it("solves the interest rate from the EMI and the tenure", () => {
    const emi = calculateEmi(2_500_000, 8.5, 240);
    const result = resolveLoanTerms({
      solveFor: "rate",
      loanAmount: 2_500_000,
      roi: "",
      tenure: tenure(20),
      emiInput: emi,
    });

    expect(result.error).toBeNull();
    expect(parseFloat(result.roi)).toBeCloseTo(8.5, 2);
  });

  it("reports an EMI below the zero-interest instalment", () => {
    const result = resolveLoanTerms({
      solveFor: "rate",
      loanAmount: 1_200_000,
      roi: "",
      tenure: tenure(10),
      // 12,00,000 over 120 months is 10,000 a month before any interest.
      emiInput: 9_000,
    });

    expect(result.error).not.toBeNull();
    expect(result.roi).toBe("");
  });
});

describe("useLoanCalculator solve modes", () => {
  const render = () =>
    renderHook(() =>
      useLoanCalculator({ loanCalculatorType: LoanCalculatorType.HOME }),
    );

  it("starts in EMI mode", () => {
    const { result } = render();

    expect(result.current.solveFor).toBe("emi");
    expect(result.current.fixedEmi).toBeUndefined();
  });

  it("carries the current EMI across when switching to tenure, keeping the same loan", () => {
    const { result } = render();
    const emiBefore = result.current.emi;
    const tenureBefore = result.current.tenure;

    act(() => result.current.setSolveFor("tenure"));

    expect(result.current.solveFor).toBe("tenure");
    // Rounded up, so the carried EMI never lengthens the loan.
    expect(result.current.emiInput).toBe(Math.ceil(emiBefore));
    expect(
      result.current.effectiveTenure.years * 12 +
        result.current.effectiveTenure.months,
    ).toBe(tenureBefore.years * 12 + tenureBefore.months);
    expect(result.current.fixedEmi).toBe(Math.ceil(emiBefore));
  });

  it("solves the rate back to the original one when switching to interest-rate mode", () => {
    const { result } = render();
    const roiBefore = parseFloat(result.current.roi);

    act(() => result.current.setSolveFor("rate"));

    expect(result.current.solveFor).toBe("rate");
    expect(parseFloat(result.current.effectiveRoi)).toBeCloseTo(roiBefore, 1);
  });

  it("updates the solved tenure when the EMI changes", () => {
    const { result } = render();
    act(() => result.current.setSolveFor("tenure"));
    const monthsBefore =
      result.current.effectiveTenure.years * 12 +
      result.current.effectiveTenure.months;

    act(() =>
      result.current.handleEmiInputChange(
        undefined,
        String(result.current.emiInput * 2),
      ),
    );

    const monthsAfter =
      result.current.effectiveTenure.years * 12 +
      result.current.effectiveTenure.months;
    expect(monthsAfter).toBeLessThan(monthsBefore);
  });
});
