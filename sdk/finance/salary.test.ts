import { gratuityAmount, gstBreakdown, hraExemption } from "./salary";
import { creditCardPayoff } from "./debt";

describe("hraExemption", () => {
  it("exempts the least of the three limits", () => {
    const result = hraExemption({
      basic: 50000,
      hraReceived: 20000,
      rentPaid: 18000,
      isMetro: true,
    })!;
    expect(result.limits).toEqual({
      received: 20000,
      rentOverTenPercent: 13000,
      percentOfBasic: 25000,
    });
    expect(result.exempt).toBe(13000);
    expect(result.taxable).toBe(7000);
    expect(result.limitedBy).toBe("rentOverTenPercent");
  });

  it("uses 40% of basic outside the metros", () => {
    const result = hraExemption({
      basic: 50000,
      hraReceived: 30000,
      rentPaid: 40000,
      isMetro: false,
    })!;
    expect(result.exempt).toBe(20000);
    expect(result.limitedBy).toBe("percentOfBasic");
  });

  it("exempts nothing without rent", () => {
    const result = hraExemption({ basic: 50000, hraReceived: 20000, rentPaid: 0, isMetro: true })!;
    expect(result.exempt).toBe(0);
    expect(result.taxable).toBe(20000);
  });
});

describe("gratuityAmount", () => {
  it("uses 15/26 and rounds a part year over six months up when covered", () => {
    const result = gratuityAmount({ monthlySalary: 52000, years: 10, months: 7 })!;
    expect(result.countedYears).toBe(11);
    expect(result.gratuity).toBe(330000);
    expect(result.eligible).toBe(true);
  });

  it("uses 15/30 and completed years when not covered", () => {
    const result = gratuityAmount({
      monthlySalary: 60000,
      years: 10,
      months: 9,
      coveredByAct: false,
    })!;
    expect(result.countedYears).toBe(10);
    expect(result.gratuity).toBe(300000);
  });

  it("caps the tax-free part at ₹20 lakh", () => {
    const result = gratuityAmount({ monthlySalary: 500000, years: 30 })!;
    expect(result.taxFree).toBe(2000000);
    expect(result.taxable).toBe(result.gratuity - 2000000);
  });

  it("flags service under five years", () => {
    expect(gratuityAmount({ monthlySalary: 50000, years: 4, months: 5 })!.eligible).toBe(false);
  });
});

describe("gstBreakdown", () => {
  it("adds tax to a net price", () => {
    const result = gstBreakdown(1000, 18, "add")!;
    expect(result.gross).toBeCloseTo(1180);
    expect(result.gst).toBeCloseTo(180);
    expect(result.cgst).toBeCloseTo(90);
  });

  it("takes tax out of a gross price", () => {
    const result = gstBreakdown(1180, 18, "remove")!;
    expect(result.net).toBeCloseTo(1000);
    expect(result.gst).toBeCloseTo(180);
  });
});

describe("creditCardPayoff", () => {
  it("counts the months to clear and the interest paid", () => {
    const result = creditCardPayoff({ balance: 12000, apr: 0, monthlyPayment: 1000 });
    expect(result).toMatchObject({ ok: true, months: 12, totalInterest: 0, totalPaid: 12000 });
  });

  it("charges monthly interest on the balance", () => {
    const result = creditCardPayoff({ balance: 100000, apr: 42, monthlyPayment: 5000 });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.months).toBeGreaterThan(20);
    expect(result.totalPaid - result.totalInterest).toBe(100000);
    expect(result.yearly[result.yearly.length - 1].balance).toBe(0);
  });

  it("refuses a payment that only covers the interest", () => {
    const result = creditCardPayoff({ balance: 100000, apr: 36, monthlyPayment: 3000 });
    expect(result).toEqual({ ok: false, reason: "payment_too_low", minimumPayment: 3001 });
  });
});
