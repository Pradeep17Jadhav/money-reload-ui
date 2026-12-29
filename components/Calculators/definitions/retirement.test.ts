import type { CalcResult, FieldValues } from "@/components/Calculator/Engine/types";
import { retirement } from "./retirement";

const base: FieldValues = {
  age: 30,
  retireAge: 60,
  lifeExpectancy: 85,
  expense: 50000,
  inflation: 6,
  preReturn: 12,
  postReturn: 8,
  savings: 500000,
};

const solve = (values: FieldValues): CalcResult => {
  const outcome = retirement.compute(values);
  if ("error" in outcome) throw new Error(outcome.error);
  return outcome;
};

describe("retirement savings chart", () => {
  it("plots one point per year until retirement", () => {
    const outcome = solve(base);
    expect(outcome.chart?.rows).toHaveLength(30);
    expect(outcome.chart?.rows[0].label).toBe("Year 1");
  });

  it("ends on the corpus the headline quotes", () => {
    const outcome = solve(base);
    const last = outcome.chart!.rows.at(-1)!;
    expect(last.corpus).toBe(outcome.headline.value);
  });

  it("ends where savings and SIPs land, within rounding of the corpus", () => {
    const outcome = solve(base);
    const last = outcome.chart!.rows.at(-1)!;
    const gap = Math.abs(Number(last.covered) - Number(last.corpus));
    expect(gap / Number(last.corpus)).toBeLessThan(0.001);
  });

  it("keeps the chart when savings already cover the corpus", () => {
    const outcome = solve({ ...base, savings: 1000000000 });
    expect(outcome.chart?.rows.length).toBeGreaterThan(0);
    expect(outcome.notice?.tone).toBe("info");
  });

  it("still refuses when retirement is not after the current age", () => {
    expect(retirement.compute({ ...base, retireAge: 30 })).toEqual({
      error: "Retirement age must be after your current age.",
    });
  });
});
