import dayjs from "dayjs";
import {
  calculateEmi,
  formatTenure,
  joinMonths,
  minimumViableEmi,
  solveAnnualRate,
  solveTenureMonths,
  splitMonths,
  summariseLoan,
} from "@/sdk/finance/loan";
import { buildAmortisation } from "@/sdk/finance/amortisation";

describe("calculateEmi", () => {
  it("matches the textbook reducing-balance EMI", () => {
    // ₹10L at 8.5% for 20 years.
    expect(calculateEmi(1_000_000, 8.5, 240)).toBeCloseTo(8678.23, 2);
  });

  it("splits the principal evenly at a zero rate", () => {
    expect(calculateEmi(120_000, 0, 12)).toBe(10_000);
  });

  it("is zero for an empty loan or tenure", () => {
    expect(calculateEmi(0, 8, 12)).toBe(0);
    expect(calculateEmi(100_000, 8, 0)).toBe(0);
  });
});

describe("solveTenureMonths", () => {
  it.each([
    [1_000_000, 8.5, 240],
    [5_000_000, 9.25, 180],
    [250_000, 14, 36],
    [800_000, 0, 48],
  ])(
    "inverts calculateEmi for %d at %d%% over %d months",
    (principal, rate, months) => {
      const emi = calculateEmi(principal, rate, months);
      const solved = solveTenureMonths(principal, rate, emi);

      expect(solved.ok).toBe(true);
      if (solved.ok) {
        expect(solved.value).toBeCloseTo(months, 6);
      }
    },
  );

  it("returns a fractional month when the EMI does not divide the loan evenly", () => {
    const solved = solveTenureMonths(100_000, 10, 9_000);

    expect(solved.ok).toBe(true);
    if (solved.ok) {
      expect(Number.isInteger(solved.value)).toBe(false);
      expect(Math.ceil(solved.value)).toBe(12);
    }
  });

  it("refuses an EMI that does not cover the first month's interest", () => {
    expect(minimumViableEmi(1_200_000, 12)).toBeCloseTo(12_000, 6);
    expect(solveTenureMonths(1_200_000, 12, 12_000)).toEqual({
      ok: false,
      reason: "emi_too_low",
    });
    expect(solveTenureMonths(1_200_000, 12, 5_000)).toEqual({
      ok: false,
      reason: "emi_too_low",
    });
  });

  it("rejects non-positive and non-finite input", () => {
    expect(solveTenureMonths(0, 8, 1_000).ok).toBe(false);
    expect(solveTenureMonths(100_000, 8, 0).ok).toBe(false);
    expect(solveTenureMonths(100_000, Number.NaN, 1_000).ok).toBe(false);
    expect(solveTenureMonths(100_000, -1, 1_000).ok).toBe(false);
  });
});

describe("solveAnnualRate", () => {
  it.each([
    [1_000_000, 8.5, 240],
    [5_000_000, 9.25, 180],
    [250_000, 14, 36],
    [300_000, 0.5, 12],
    [2_000_000, 24, 60],
  ])(
    "recovers the rate for %d at %d%% over %d months",
    (principal, rate, months) => {
      const emi = calculateEmi(principal, rate, months);
      const solved = solveAnnualRate(principal, emi, months);

      expect(solved.ok).toBe(true);
      if (solved.ok) {
        expect(solved.value).toBeCloseTo(rate, 6);
      }
    },
  );

  it("returns zero when the EMI only repays the principal", () => {
    expect(solveAnnualRate(120_000, 10_000, 12)).toEqual({
      ok: true,
      value: 0,
    });
  });

  it("refuses an EMI that repays less than was borrowed", () => {
    expect(solveAnnualRate(120_000, 9_000, 12)).toEqual({
      ok: false,
      reason: "emi_too_low",
    });
  });

  it("refuses an EMI that would need a rate beyond the search range", () => {
    expect(solveAnnualRate(100_000, 100_000, 12)).toEqual({
      ok: false,
      reason: "emi_too_high",
    });
  });

  it("rejects non-positive input", () => {
    expect(solveAnnualRate(0, 1_000, 12).ok).toBe(false);
    expect(solveAnnualRate(100_000, 0, 12).ok).toBe(false);
    expect(solveAnnualRate(100_000, 1_000, 0).ok).toBe(false);
  });
});

describe("summariseLoan", () => {
  it("derives totals from the EMI", () => {
    const summary = summariseLoan(1_000_000, 8.5, 240);

    expect(summary.totalPayment).toBeCloseTo(summary.emi * 240, 6);
    expect(summary.totalInterest).toBeCloseTo(
      summary.totalPayment - 1_000_000,
      6,
    );
    expect(summary.timesPaid).toBeCloseTo(summary.totalPayment / 1_000_000, 6);
  });
});

describe("tenure helpers", () => {
  it("splits and joins months", () => {
    expect(splitMonths(147)).toEqual({ years: 12, months: 3 });
    expect(joinMonths({ years: 12, months: 3 })).toBe(147);
  });

  it("formats tenures the way people say them", () => {
    expect(formatTenure(147)).toBe("12 yrs 3 mos");
    expect(formatTenure(12)).toBe("1 yr");
    expect(formatTenure(1)).toBe("1 mo");
    expect(formatTenure(0)).toBe("0 mos");
  });
});

describe("buildAmortisation with a fixed EMI", () => {
  it("runs on the chosen EMI and closes with a smaller final instalment", () => {
    const solved = solveTenureMonths(100_000, 10, 9_000);
    if (!solved.ok) throw new Error("expected a tenure");
    const months = Math.ceil(solved.value);

    const schedule = buildAmortisation({
      loanAmount: 100_000,
      rateOfInterest: 10,
      tenureMonths: months,
      baseDate: dayjs("2026-01-01"),
      prepaymentsByMonth: {},
      overrides: {},
      emi: 9_000,
    });

    expect(schedule.baseEmi).toBe(9_000);
    expect(schedule.monthlyRows).toHaveLength(months);
    expect(schedule.monthlyRows[0].totalPaid).toBe(9_000);
    expect(schedule.monthlyRows[months - 1].totalPaid).toBeLessThan(9_000);
    expect(schedule.unpaidBalance).toBe(0);
    expect(schedule.totals.principalPaid).toBeCloseTo(100_000, -1);
  });
});
