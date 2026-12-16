import { sipValue } from "./returns";
import {
  cagr,
  compoundInterest,
  futureCost,
  goalPlan,
  inflationSchedule,
  presentValue,
  requiredMonthlySip,
  retirementPlan,
  simpleInterest,
  swpSchedule,
} from "./planning";

describe("compoundInterest", () => {
  it("compounds at the stated frequency", () => {
    const result = compoundInterest({
      principal: 100000,
      rate: 10,
      years: 2,
      compoundingsPerYear: 1,
    });
    expect(result.maturity).toBe(121000);
    expect(result.interest).toBe(21000);
    expect(result.rows.map((row) => row.value)).toEqual([110000, 121000]);
  });

  it("grows more with more frequent compounding", () => {
    const yearly = compoundInterest({ principal: 1e5, rate: 12, years: 5, compoundingsPerYear: 1 });
    const monthly = compoundInterest({ principal: 1e5, rate: 12, years: 5, compoundingsPerYear: 12 });
    expect(monthly.maturity).toBeGreaterThan(yearly.maturity);
  });

  it("returns nothing for unusable input", () => {
    expect(compoundInterest({ principal: 0, rate: 10, years: 2 }).rows).toEqual([]);
  });
});

describe("simpleInterest", () => {
  it("charges interest on the principal only", () => {
    const result = simpleInterest({ principal: 50000, rate: 8, years: 3 });
    expect(result.interest).toBe(12000);
    expect(result.maturity).toBe(62000);
    expect(result.rows).toHaveLength(3);
  });
});

describe("cagr", () => {
  it("is the constant yearly rate between two values", () => {
    expect(cagr(100, 200, 1)).toBeCloseTo(100);
    expect(cagr(100000, 161051, 5)).toBeCloseTo(10, 3);
  });

  it("is undefined for non-positive values", () => {
    expect(cagr(0, 100, 3)).toBeNull();
    expect(cagr(100, 100, 0)).toBeNull();
  });
});

describe("inflation", () => {
  it("future cost and present value are inverses", () => {
    const cost = futureCost(100000, 6, 10);
    expect(cost).toBeCloseTo(179084.77, 1);
    expect(presentValue(cost, 6, 10)).toBeCloseTo(100000, 6);
  });

  it("schedules one row a year", () => {
    const rows = inflationSchedule(1000, 5, 3);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toEqual({ year: 1, cost: 1050, purchasingPower: 952 });
  });
});

describe("requiredMonthlySip", () => {
  it("is the instalment the SIP calculator grows to the target", () => {
    const monthly = requiredMonthlySip({ target: 1000000, rate: 12, months: 120 });
    const grown = sipValue({
      monthlyAmount: monthly,
      rate: 12,
      tenure: { years: 10, months: 0, days: 0 },
    });
    expect(Math.abs(grown - 1000000)).toBeLessThan(5);
  });

  it("is zero when savings already cover the target", () => {
    expect(
      requiredMonthlySip({ target: 1000, rate: 10, months: 12, currentSavings: 5000 }),
    ).toBe(0);
  });
});

describe("goalPlan", () => {
  it("inflates the goal and works back to SIP and lumpsum", () => {
    const plan = goalPlan({ goalToday: 1000000, years: 10, inflation: 6, rate: 12 });
    expect(plan).not.toBeNull();
    expect(plan!.futureGoal).toBeCloseTo(1790847.7, 0);
    expect(plan!.lumpsumToday).toBeCloseTo(plan!.futureGoal / Math.pow(1.12, 10), 3);
    expect(plan!.monthlySip).toBeGreaterThan(0);
    expect(plan!.totalSipInvested).toBeCloseTo(plan!.monthlySip * 120, 6);
  });

  it("rejects a goal with no horizon", () => {
    expect(goalPlan({ goalToday: 1000, years: 0, inflation: 6, rate: 12 })).toBeNull();
  });
});

describe("retirementPlan", () => {
  const base = {
    currentAge: 30,
    retirementAge: 60,
    lifeExpectancy: 85,
    monthlyExpenses: 50000,
    inflation: 6,
    preRetirementReturn: 12,
    postRetirementReturn: 7,
  };

  it("needs a corpus larger than a single year of expenses at retirement", () => {
    const plan = retirementPlan(base)!;
    expect(plan.yearsToRetire).toBe(30);
    expect(plan.yearsInRetirement).toBe(25);
    expect(plan.monthlyExpenseAtRetirement).toBeCloseTo(50000 * Math.pow(1.06, 30), 3);
    expect(plan.corpusNeeded).toBeGreaterThan(plan.monthlyExpenseAtRetirement * 12 * 15);
    expect(plan.monthlySip).toBeGreaterThan(0);
  });

  it("needs exactly expenses × months when the corpus earns inflation", () => {
    const plan = retirementPlan({ ...base, postRetirementReturn: 6 })!;
    expect(plan.corpusNeeded).toBeCloseTo(plan.monthlyExpenseAtRetirement * 300, 3);
  });

  it("rejects impossible ages", () => {
    expect(retirementPlan({ ...base, retirementAge: 25 })).toBeNull();
    expect(retirementPlan({ ...base, lifeExpectancy: 55 })).toBeNull();
  });
});

describe("swpSchedule", () => {
  it("keeps the balance when withdrawals are below the returns", () => {
    const result = swpSchedule({ corpus: 1000000, monthlyWithdrawal: 5000, rate: 10, years: 10 });
    expect(result.rows).toHaveLength(10);
    expect(result.monthsLasted).toBeNull();
    expect(result.totalWithdrawn).toBe(600000);
    expect(result.finalBalance).toBeGreaterThan(1000000);
  });

  it("reports when the money runs out", () => {
    const result = swpSchedule({ corpus: 100000, monthlyWithdrawal: 10000, rate: 0, years: 5 });
    expect(result.monthsLasted).toBe(10);
    expect(result.finalBalance).toBe(0);
    expect(result.totalWithdrawn).toBe(100000);
  });

  it("raises the withdrawal every year with a step-up", () => {
    const result = swpSchedule({
      corpus: 1e7,
      monthlyWithdrawal: 10000,
      rate: 8,
      years: 2,
      stepUpPercent: 10,
    });
    expect(result.rows[0].withdrawn).toBe(120000);
    expect(result.rows[1].withdrawn).toBe(132000);
  });
});
