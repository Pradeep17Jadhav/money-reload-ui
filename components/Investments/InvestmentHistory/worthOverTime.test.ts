import { InvestmentType } from "@/types/FinanceTypes";
import type { Investment } from "@/types/FinanceTypes";
import type { InvestmentHistory } from "@/types/HistoryTypes";
import { investmentWorthOn, worthOverTime } from "./worthOverTime";

const none = { value: 0, invested: 0 };
const point = (date: string, overrides = {}): InvestmentHistory["points"][number] => ({
  date,
  stocks: none,
  funds: none,
  gold: none,
  providentFund: none,
  ...overrides,
});

const holding = (overrides: Partial<Investment>) =>
  ({
    type: InvestmentType.FD,
    startDate: "2026-01-01",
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

const byHand = holding({
  type: InvestmentType.REAL_ESTATE,
  startDate: "2026-01-01",
  currentValue: 20_000_000,
});

describe("worthOverTime", () => {
  const points = [
    point("2026-01-01"),
    point("2026-02-01"),
    point("2026-03-01", { gold: { value: 300, invested: 200 } }),
    point("2026-04-01", {
      gold: { value: 400, invested: 200 },
      stocks: { value: 50, invested: 60 },
    }),
  ];

  it("adds up only the chosen kinds, from the day before the first purchase", () => {
    expect(worthOverTime(points, ["gold", "stocks"])).toEqual([
      { date: "2026-02-01", value: 0, invested: 0, byKind: [none, none] },
      {
        date: "2026-03-01",
        value: 300,
        invested: 200,
        byKind: [{ value: 300, invested: 200 }, none],
      },
      expect.objectContaining({ date: "2026-04-01", value: 450, invested: 260 }),
    ]);
    expect(worthOverTime(points, ["stocks"]).at(-1)).toMatchObject({ value: 50, invested: 60 });
    expect(worthOverTime(points, ["funds"])).toEqual([]);
  });

  it("works out the listed holdings for every day", () => {
    const [, , march] = worthOverTime(points, ["type:fd"], [holding({}), byHand]);
    expect(march).toMatchObject({ date: "2026-03-01", invested: 10_000_000 });
    // Two months at 1% a month.
    expect(march.value / 10_000_000).toBeCloseTo(1.0201, 3);
  });
});

describe("investmentWorthOn", () => {
  it("is nothing before the start", () => {
    expect(investmentWorthOn(holding({}), "2025-12-31")).toEqual(none);
  });

  it("goes straight to today's value for what the user values", () => {
    expect(investmentWorthOn(byHand, "2026-01-01", "2026-03-02").value).toBe(10_000_000);
    expect(investmentWorthOn(byHand, "2026-01-31", "2026-03-02").value).toBe(15_000_000);
    expect(investmentWorthOn(byHand, "2026-03-02", "2026-03-02").value).toBe(20_000_000);
  });
});
