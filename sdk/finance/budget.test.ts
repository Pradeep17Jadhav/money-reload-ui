import { averageSpending, budgetFor, budgetProgress, daysLeftIn } from "@/sdk/finance/budget";
import type { Budget } from "@/types/BudgetTypes";

const budget = (month: string, change: Partial<Budget> = {}): Budget => ({
  month,
  limits: [
    { tagId: "food_and_drinks", amount: 1_000_000 },
    { tagId: "travel", amount: 500_000 },
  ],
  total: null,
  ...change,
});

describe("budgetFor", () => {
  const budgets = [budget("2026-10"), budget("2026-06"), budget("2026-12")];

  it.each([
    ["2026-05", undefined],
    ["2026-06", "2026-06"],
    ["2026-09", "2026-06"],
    ["2026-11", "2026-10"],
    ["2027-03", "2026-12"],
  ])("finds the budget that %s runs on", (month, start) => {
    expect(budgetFor(budgets, month)?.month).toBe(start);
  });
});

describe("budgetProgress", () => {
  const spending = {
    expense: 1_900_000,
    byTag: { food_and_drinks: 400_000, travel: 600_000, shopping: 900_000 },
  };

  it("counts only the limited categories when there is no total", () => {
    const progress = budgetProgress(budget("2026-10"), spending);

    expect(progress).toMatchObject({ limit: 1_500_000, spent: 1_000_000, left: 500_000 });
    expect(progress.rows.map(({ tagId, left }) => [tagId, left])).toEqual([
      ["travel", -100_000],
      ["food_and_drinks", 600_000],
    ]);
    expect(progress.unplanned).toEqual([{ tagId: "shopping", spent: 900_000 }]);
  });

  it("counts everything against a total", () => {
    expect(budgetProgress(budget("2026-10", { total: 1_800_000 }), spending)).toMatchObject({
      limit: 1_800_000,
      spent: 1_900_000,
      left: -100_000,
    });
  });
});

describe("averageSpending", () => {
  it("leaves out months nothing was recorded in, and rounds up to ₹100", () => {
    expect(
      averageSpending([
        { expense: 0, byTag: {} },
        { expense: 1_000_100, byTag: { food_and_drinks: 1_000_100 } },
        { expense: 500_000, byTag: { food_and_drinks: 400_000, travel: 100_000 } },
      ]),
    ).toEqual({ food_and_drinks: 710_000, travel: 50_000 });
  });

  it("has nothing to say without a month", () => {
    expect(averageSpending([])).toEqual({});
  });
});

describe("daysLeftIn", () => {
  it.each([
    ["2026-12", 2],
    ["2026-11", 0],
    ["2027-02", 28],
  ])("counts the days of %s from 30 December 2026", (month, days) => {
    expect(daysLeftIn(month, "2026-12-30")).toBe(days);
  });
});
