import {
  creditCardPayoff,
  loanEligibility,
  prepayVsInvest,
  prepayVsInvestSchedule,
  rentVsBuy,
} from "./debt";

describe("prepayVsInvestSchedule", () => {
  const inputs = {
    outstanding: 3000000,
    loanRate: 8.75,
    remainingYears: 15,
    lumpSum: 500000,
    investReturn: 11,
  };

  it("ends at the same comparison as prepayVsInvest, within a rupee", () => {
    const rows = prepayVsInvestSchedule(inputs);
    const last = rows[rows.length - 1];
    const summary = prepayVsInvest(inputs);

    const signed =
      summary.better === "prepay" ? summary.difference : -summary.difference;

    expect(rows).toHaveLength(15);
    expect(last.year).toBe(15);
    expect(Math.abs(last.prepay - last.invest - signed)).toBeLessThanOrEqual(1);
  });

  it("stays finite when the lump sum clears the whole loan on day one", () => {
    const rows = prepayVsInvestSchedule({ ...inputs, lumpSum: 3000000 });

    expect(rows[0].prepay).toBeGreaterThan(0);
    expect(
      rows.every(
        (row) => Number.isFinite(row.prepay) && Number.isFinite(row.invest),
      ),
    ).toBe(true);
  });
});

describe("creditCardPayoff", () => {
  it("never clears a balance whose payment does not beat the interest", () => {
    const result = creditCardPayoff({
      balance: 100000,
      apr: 42,
      monthlyPayment: 3500,
    });
    expect(result.months).toBeNull();
    expect(result.rows).toEqual([]);
  });

  it("clears an interest-free balance in balance ÷ payment months", () => {
    const result = creditCardPayoff({
      balance: 12000,
      apr: 0,
      monthlyPayment: 1000,
    });
    expect(result.months).toBe(12);
    expect(result.totalInterest).toBe(0);
    expect(result.totalPaid).toBe(12000);
  });

  it("charges interest monthly at APR ÷ 12", () => {
    const result = creditCardPayoff({
      balance: 50000,
      apr: 36,
      monthlyPayment: 5000,
    });
    expect(result.months).toBeGreaterThan(10);
    expect(result.totalPaid).toBe(50000 + (result.totalInterest ?? 0));
  });
});

describe("loanEligibility", () => {
  it("lets EMIs take the FOIR share of income, less existing EMIs", () => {
    const result = loanEligibility({
      monthlyIncome: 100000,
      existingEmis: 10000,
      rate: 0,
      years: 10,
    });
    expect(result.maxEmi).toBe(40000);
    expect(result.loanAmount).toBe(40000 * 120);
    expect(result.totalInterest).toBe(0);
  });

  it("lends the amount whose EMI is the maximum EMI", () => {
    const result = loanEligibility({
      monthlyIncome: 150000,
      rate: 8.5,
      years: 20,
    });
    expect(result.maxEmi).toBe(75000);
    expect(result.loanAmount).toBeGreaterThan(8000000);
    expect(result.loanAmount).toBeLessThan(9000000);
  });

  it("offers nothing when existing EMIs already use the limit", () => {
    expect(
      loanEligibility({
        monthlyIncome: 50000,
        existingEmis: 30000,
        rate: 9,
        years: 5,
      }).loanAmount,
    ).toBe(0);
  });
});

describe("prepayVsInvest", () => {
  const base = {
    outstanding: 3000000,
    loanRate: 9,
    remainingYears: 15,
    lumpSum: 500000,
  };

  it("favours prepaying when investments earn less than the loan costs", () => {
    const result = prepayVsInvest({ ...base, investReturn: 5 });
    expect(result.better).toBe("prepay");
    expect(result.monthsSaved).toBeGreaterThan(0);
    expect(result.interestSaved).toBeGreaterThan(0);
  });

  it("favours investing when investments earn well above the loan rate", () => {
    expect(prepayVsInvest({ ...base, investReturn: 15 }).better).toBe("invest");
  });
});

describe("rentVsBuy", () => {
  const base = {
    homePrice: 10000000,
    downPaymentPercent: 20,
    loanRate: 8.5,
    loanYears: 20,
    monthlyRent: 30000,
    rentIncrease: 5,
    appreciation: 5,
    investReturn: 10,
    horizonYears: 15,
  };

  it("tracks both paths year by year over the horizon", () => {
    const result = rentVsBuy(base);
    expect(result.rows).toHaveLength(15);
    expect(result.downPayment).toBe(2000000);
    expect(result.homeValue).toBe(Math.round(10000000 * Math.pow(1.05, 15)));
  });

  it("favours buying when the home appreciates much faster than investments", () => {
    expect(
      rentVsBuy({ ...base, appreciation: 12, investReturn: 4 }).better,
    ).toBe("buy");
  });

  it("favours renting when rent is cheap and investments do well", () => {
    expect(
      rentVsBuy({
        ...base,
        monthlyRent: 10000,
        appreciation: 2,
        investReturn: 13,
      }).better,
    ).toBe("rent");
  });
});
