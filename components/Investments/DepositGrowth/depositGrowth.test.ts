import { InvestmentType } from "@/types/FinanceTypes";
import type { Investment } from "@/types/FinanceTypes";
import { depositGrowth } from "./depositGrowth";

const deposit = (overrides: Partial<Investment> = {}) =>
  ({
    type: InvestmentType.FD,
    startDate: "2025-01-15",
    amount: 10_000_000,
    monthlyAmount: null,
    rate: 12,
    tenureYears: 1,
    tenureMonths: 0,
    tenureDays: 0,
    compoundingsPerYear: 12,
    stepUpPercent: null,
    currentValue: null,
    status: "active",
    ...overrides,
  }) as Investment;

describe("depositGrowth", () => {
  it("runs from the first start to the last maturity, split at today", () => {
    const growth = depositGrowth([deposit(), deposit({ startDate: "2025-07-15" })], "2025-08-20");
    expect(growth?.dates[0]).toBe("2025-01-15");
    expect(growth?.dates.at(-1)).toBe("2026-07-15");
    const today = growth!.dates.indexOf("2025-08-20");
    expect(growth?.soFar[today]).toBe(growth?.ahead[today]);
    expect(growth?.soFar[today + 1]).toBeNull();
    expect(growth?.ahead[today - 1]).toBeNull();
    expect(growth?.invested[0]).toBe(10_000_000);
    expect(growth?.invested.at(-1)).toBe(20_000_000);
    // Both at their maturity value, 12.68% up.
    expect((growth?.ahead.at(-1) ?? 0) / 20_000_000).toBeCloseTo(1.1268, 3);
  });

  it("keeps long terms to about sixty points", () => {
    const growth = depositGrowth([deposit({ tenureYears: 20 })], "2025-08-20");
    expect(growth?.dates.length).toBeLessThan(65);
  });

  it("is nothing without an end", () => {
    expect(depositGrowth([])).toBeNull();
    expect(depositGrowth([deposit({ tenureYears: 0 })])).toBeNull();
  });
});
