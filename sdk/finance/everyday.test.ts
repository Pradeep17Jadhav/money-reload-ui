import {
  cagr,
  compoundInterest,
  gratuity,
  gstBreakdown,
  hraExemption,
  inflationImpact,
} from "./everyday";

describe("compoundInterest", () => {
  it("compounds at the chosen frequency and reports simple interest beside it", () => {
    const result = compoundInterest({
      principal: 100000,
      rate: 10,
      years: 2,
      compoundingsPerYear: 1,
    });

    expect(result.maturity).toBe(121000);
    expect(result.interest).toBe(21000);
    expect(result.simpleInterest).toBe(20000);
    expect(result.rows.map((row) => row.balance)).toEqual([110000, 121000]);
  });

  it("earns more the more often it compounds", () => {
    const yearly = compoundInterest({
      principal: 1e5,
      rate: 12,
      years: 5,
      compoundingsPerYear: 1,
    });
    const monthly = compoundInterest({
      principal: 1e5,
      rate: 12,
      years: 5,
      compoundingsPerYear: 12,
    });
    expect(monthly.maturity).toBeGreaterThan(yearly.maturity);
    expect(monthly.effectiveAnnualRate).toBeCloseTo(12.6825, 3);
  });
});

describe("cagr", () => {
  it("is the yearly rate that turns the start value into the end value", () => {
    expect(cagr({ startValue: 100, endValue: 200, years: 5 })).toBeCloseTo(
      14.87,
      2,
    );
  });

  it("has no answer for a non-positive start or period", () => {
    expect(cagr({ startValue: 0, endValue: 200, years: 5 })).toBeNull();
    expect(cagr({ startValue: 100, endValue: 200, years: 0 })).toBeNull();
  });
});

describe("inflationImpact", () => {
  it("raises costs and shrinks purchasing power by the same factor", () => {
    const result = inflationImpact({ amount: 100000, inflation: 6, years: 10 });
    expect(result.futureCost).toBe(Math.round(100000 * Math.pow(1.06, 10)));
    expect(result.purchasingPower).toBe(
      Math.round(100000 / Math.pow(1.06, 10)),
    );
    expect(result.rows).toHaveLength(10);
  });
});

describe("gstBreakdown", () => {
  it("adds tax to a pre-tax price and splits it into CGST and SGST", () => {
    expect(gstBreakdown({ amount: 1000, rate: 18, mode: "add" })).toEqual({
      net: 1000,
      gst: 180,
      gross: 1180,
      cgst: 90,
      sgst: 90,
    });
  });

  it("backs the tax out of an inclusive price", () => {
    const result = gstBreakdown({ amount: 1180, rate: 18, mode: "remove" });
    expect(result.net).toBe(1000);
    expect(result.gst).toBe(180);
    expect(result.gross).toBe(1180);
  });
});

describe("hraExemption", () => {
  it("exempts the least of the three limits", () => {
    const result = hraExemption({
      basic: 600000,
      hraReceived: 300000,
      rentPaid: 240000,
      metro: true,
    });
    expect(result.limits).toEqual({
      hraReceived: 300000,
      rentOverTenPercent: 180000,
      salaryShare: 300000,
    });
    expect(result.exempt).toBe(180000);
    expect(result.taxable).toBe(120000);
  });

  it("uses 40% of salary outside the metros, and DA counts as salary", () => {
    const result = hraExemption({
      basic: 500000,
      da: 100000,
      hraReceived: 400000,
      rentPaid: 600000,
      metro: false,
    });
    expect(result.exempt).toBe(240000);
  });

  it("exempts nothing when rent is under 10% of salary", () => {
    expect(
      hraExemption({
        basic: 600000,
        hraReceived: 100000,
        rentPaid: 50000,
        metro: true,
      }).exempt,
    ).toBe(0);
  });
});

describe("gratuity", () => {
  it("rounds six months or more up to a year under the Act", () => {
    const result = gratuity({ monthlySalary: 52000, years: 10, months: 7 });
    expect(result.countedYears).toBe(11);
    expect(result.amount).toBe(330000);
    expect(result.eligible).toBe(true);
  });

  it("counts only completed years and a 30-day month outside the Act", () => {
    const result = gratuity({
      monthlySalary: 60000,
      years: 10,
      months: 9,
      coveredByAct: false,
    });
    expect(result.countedYears).toBe(10);
    expect(result.amount).toBe(300000);
  });

  it("caps the tax-free part at ₹20 lakh", () => {
    const result = gratuity({ monthlySalary: 500000, years: 30 });
    expect(result.taxFree).toBe(2000000);
    expect(result.taxable).toBe(result.amount - 2000000);
  });

  it("flags service under five years as not yet eligible", () => {
    expect(
      gratuity({ monthlySalary: 50000, years: 4, months: 8 }).eligible,
    ).toBe(false);
  });
});
