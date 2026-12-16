import { epfMaturity, npsMaturity, ppfMaturity, ssyMaturity } from "./schemes";

describe("ppfMaturity", () => {
  it("matches the published 15-year figure at 7.1%", () => {
    const result = ppfMaturity({ yearlyDeposit: 150000, rate: 7.1 });
    expect(result.rows).toHaveLength(15);
    expect(result.invested).toBe(2250000);
    // The figure every PPF table quotes for ₹1.5 lakh a year at 7.1%.
    expect(result.maturity).toBe(4068209);
    expect(result.interest).toBe(result.maturity - result.invested);
  });

  it("never runs for less than the 15-year lock-in", () => {
    expect(ppfMaturity({ yearlyDeposit: 1000, rate: 7, years: 5 }).rows).toHaveLength(15);
  });

  it("extends with contributions", () => {
    const result = ppfMaturity({ yearlyDeposit: 1000, rate: 7, years: 20 });
    expect(result.rows).toHaveLength(20);
    expect(result.invested).toBe(20000);
  });
});

describe("ssyMaturity", () => {
  it("takes deposits for 15 years and matures at 21", () => {
    const result = ssyMaturity({ yearlyDeposit: 100000, rate: 8.2 });
    expect(result.rows).toHaveLength(21);
    expect(result.invested).toBe(1500000);
    expect(result.rows[15].deposited).toBe(0);
    expect(result.rows[20].balance).toBe(result.maturity);
    expect(result.maturity).toBeGreaterThan(4000000);
  });
});

describe("epfMaturity", () => {
  it("adds 15.67% of basic every month plus interest", () => {
    const result = epfMaturity({
      monthlyBasic: 10000,
      currentAge: 59,
      retirementAge: 60,
      salaryGrowth: 0,
      rate: 0,
    });
    expect(result.employeeTotal).toBe(14400);
    expect(result.employerTotal).toBe(4404);
    expect(result.maturity).toBe(18804);
    expect(result.interest).toBe(0);
  });

  it("earns interest and grows with the salary", () => {
    const flat = epfMaturity({
      monthlyBasic: 30000,
      currentAge: 30,
      retirementAge: 58,
      salaryGrowth: 0,
      rate: 8.25,
    });
    const rising = epfMaturity({
      monthlyBasic: 30000,
      currentAge: 30,
      retirementAge: 58,
      salaryGrowth: 5,
      rate: 8.25,
    });
    expect(flat.rows).toHaveLength(28);
    expect(flat.interest).toBeGreaterThan(0);
    expect(rising.maturity).toBeGreaterThan(flat.maturity);
  });
});

describe("npsMaturity", () => {
  it("splits the corpus between annuity and lump sum", () => {
    const result = npsMaturity({
      monthlyContribution: 5000,
      currentAge: 30,
      rate: 10,
      annuityPercent: 40,
      annuityRate: 6,
    })!;
    expect(result.years).toBe(30);
    expect(result.invested).toBe(1800000);
    expect(result.lumpsum + result.annuityCorpus).toBeCloseTo(result.corpus, -1);
    expect(result.monthlyPension).toBe(Math.round((result.annuityCorpus * 0.06) / 12));
  });

  it("never annuitises less than the minimum share", () => {
    const result = npsMaturity({
      monthlyContribution: 5000,
      currentAge: 40,
      rate: 10,
      annuityPercent: 5,
      annuityRate: 6,
    })!;
    expect(result.annuityCorpus).toBe(Math.round(result.corpus * 0.2));
  });

  it("rejects an age past retirement", () => {
    expect(
      npsMaturity({
        monthlyContribution: 5000,
        currentAge: 61,
        rate: 10,
        annuityPercent: 40,
        annuityRate: 6,
      }),
    ).toBeNull();
  });
});
