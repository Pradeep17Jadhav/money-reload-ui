import { sipValue } from "./returns";
import {
  annualDepositSchedule,
  epfProjection,
  goalPlan,
  npsProjection,
  ppfSchedule,
  retirementPlan,
  sipNeededFor,
  ssySchedule,
  swpSchedule,
} from "./planning";

describe("annual deposit schemes", () => {
  it("compounds PPF yearly on deposits made at the start of each year", () => {
    const rows = ppfSchedule({ yearlyDeposit: 150000, rate: 7.1, years: 15 });

    expect(rows).toHaveLength(15);
    expect(rows[0]).toEqual({
      year: 1,
      deposited: 150000,
      interest: 10650,
      balance: 160650,
    });
    expect(rows[14].deposited).toBe(2250000);
    // The figure every PPF calculator quotes for the maximum deposit at 7.1%.
    expect(rows[14].balance).toBeCloseTo(4068209, -1);
  });

  it("stops SSY deposits after 15 years but keeps compounding to year 21", () => {
    const rows = ssySchedule({ yearlyDeposit: 100000, rate: 8.2 });

    expect(rows).toHaveLength(21);
    expect(rows[14].deposited).toBe(1500000);
    expect(rows[20].deposited).toBe(1500000);
    expect(rows[20].balance).toBeCloseTo(
      rows[14].balance * Math.pow(1.082, 6),
      -2,
    );
  });

  it("earns nothing at a zero rate", () => {
    const rows = annualDepositSchedule({
      yearlyDeposit: 1000,
      rate: 0,
      years: 3,
    });
    expect(rows.map((row) => row.balance)).toEqual([1000, 2000, 3000]);
  });
});

describe("swpSchedule", () => {
  it("lets an untouched corpus grow at the annual rate", () => {
    const result = swpSchedule({
      corpus: 100000,
      monthlyWithdrawal: 0,
      rate: 10,
      years: 2,
    });

    expect(result.finalBalance).toBeCloseTo(121000, -1);
    expect(result.depletedInMonth).toBeNull();
    expect(result.rows).toHaveLength(2);
  });

  it("reports the month the money runs out", () => {
    const result = swpSchedule({
      corpus: 12000,
      monthlyWithdrawal: 1000,
      rate: 0,
      years: 5,
    });

    expect(result.depletedInMonth).toBe(12);
    expect(result.totalWithdrawn).toBe(12000);
    expect(result.finalBalance).toBe(0);
    expect(result.rows[result.rows.length - 1]).toEqual({
      year: 1,
      withdrawn: 12000,
      balance: 0,
    });
  });

  it("raises the withdrawal each year when asked", () => {
    const flat = swpSchedule({
      corpus: 1e6,
      monthlyWithdrawal: 5000,
      rate: 8,
      years: 10,
    });
    const rising = swpSchedule({
      corpus: 1e6,
      monthlyWithdrawal: 5000,
      rate: 8,
      years: 10,
      increasePercent: 10,
    });
    expect(rising.totalWithdrawn).toBeGreaterThan(flat.totalWithdrawn);
  });
});

describe("goal and retirement planning", () => {
  it("finds the SIP that grows to the target", () => {
    const sip = sipNeededFor({ futureValue: 1000000, rate: 12, months: 120 });
    const grown = sipValue({
      monthlyAmount: sip,
      rate: 12,
      tenure: { years: 10, months: 0, days: 0 },
    });
    expect(grown).toBeCloseTo(1000000, -1);
  });

  it("inflates the target before solving for it", () => {
    const plan = goalPlan({
      target: 1000000,
      years: 10,
      rate: 12,
      inflation: 6,
    });

    expect(plan.futureTarget).toBe(Math.round(1000000 * Math.pow(1.06, 10)));
    expect(plan.lumpsumToday).toBe(
      Math.round(plan.futureTarget / Math.pow(1.12, 10)),
    );
    expect(
      Math.abs(plan.totalSipInvested - plan.monthlySip * 120),
    ).toBeLessThan(120);
  });

  it("needs exactly expenses × months when returns only match inflation", () => {
    const plan = retirementPlan({
      currentAge: 60,
      retireAge: 60,
      lifeExpectancy: 80,
      monthlyExpense: 50000,
      inflation: 6,
      preReturn: 10,
      postReturn: 6,
    });
    expect(plan.corpusNeeded).toBe(50000 * 240);
    expect(plan.monthlySip).toBe(0);
  });

  it("counts existing savings against the corpus", () => {
    const base = {
      currentAge: 30,
      retireAge: 60,
      lifeExpectancy: 85,
      monthlyExpense: 40000,
      inflation: 6,
      preReturn: 11,
      postReturn: 7,
    };
    const fresh = retirementPlan(base);
    const saver = retirementPlan({ ...base, currentSavings: 1000000 });

    expect(saver.corpusNeeded).toBe(fresh.corpusNeeded);
    expect(saver.monthlySip).toBeLessThan(fresh.monthlySip);
    expect(fresh.monthlyExpenseAtRetirement).toBe(
      Math.round(40000 * Math.pow(1.06, 30)),
    );
  });
});

describe("epfProjection", () => {
  it("routes the EPS share (8.33% of up to ₹15,000) out of the employer's 12%", () => {
    const result = epfProjection({
      monthlyBasic: 50000,
      currentAge: 30,
      retireAge: 31,
      rate: 0,
    });
    // 6,000 from the employee, 6,000 − 1,249.50 from the employer, for 12 months.
    expect(result.contributed).toBe(Math.round((6000 + 4750.5) * 12));
    expect(result.interest).toBe(0);
  });

  it("adds interest and the opening balance", () => {
    const result = epfProjection({
      monthlyBasic: 30000,
      currentAge: 30,
      retireAge: 58,
      salaryGrowth: 5,
      rate: 8.25,
      currentBalance: 200000,
    });
    expect(result.rows).toHaveLength(28);
    expect(result.rows[27].age).toBe(58);
    expect(result.balance).toBeGreaterThan(result.contributed);
  });
});

describe("npsProjection", () => {
  it("splits the corpus into annuity and lump sum and prices the pension", () => {
    const result = npsProjection({
      monthlyContribution: 10000,
      currentAge: 30,
      retireAge: 60,
      rate: 10,
      annuityPercent: 40,
      annuityRate: 6,
    });

    expect(result.invested).toBe(10000 * 360);
    expect(result.lumpsum + result.annuityCorpus).toBeCloseTo(
      result.corpus,
      -1,
    );
    expect(result.monthlyPension).toBe(
      Math.round((result.annuityCorpus * 0.06) / 12),
    );
    expect(result.rows).toHaveLength(30);
  });
});
