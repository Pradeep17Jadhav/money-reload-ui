import dayjs from "dayjs";
import { buildAmortisation } from "./amortisation";
import type { AmortisationInput } from "./amortisation";
import { describeLoanChanges } from "./loanChanges";

const loan: AmortisationInput = {
  loanAmount: 1_000_000,
  rateOfInterest: 12,
  tenureMonths: 60,
  baseDate: dayjs("2026-01-01"),
  prepaymentsByMonth: {},
  overrides: {},
};
const untouched = buildAmortisation(loan);
const describeWith = (change: Partial<AmortisationInput>) =>
  describeLoanChanges(buildAmortisation({ ...loan, ...change }), untouched);

describe("describeLoanChanges", () => {
  it("reports no change for a loan left alone", () => {
    const changes = describeWith({});

    expect(changes.emi).toEqual({
      original: untouched.baseEmi,
      current: untouched.baseEmi,
      since: null,
    });
    expect(changes.rate.since).toBeNull();
    expect(changes).toMatchObject({
      originalMonths: 60,
      actualMonths: 60,
      interestSaved: 0,
      prepaymentCount: 0,
      disbursed: 0,
      unpaidBalance: 0,
    });
  });

  it("takes the EMI of the last change, and the month it starts", () => {
    const { emi } = describeWith({
      overrides: { 5: { emi: 25_000 }, 11: { emi: 30_000 } },
    });

    expect(emi).toEqual({
      original: untouched.baseEmi,
      current: 30_000,
      since: 202612,
    });
  });

  it("does not read a one-month prepayment after an EMI change as a new EMI", () => {
    const { emi, prepaymentCount } = describeWith({
      overrides: { 5: { emi: 25_000 }, 11: { prepayment: 50_000 } },
    });

    expect(emi).toMatchObject({ current: 25_000, since: 202606 });
    expect(prepaymentCount).toBe(1);
  });

  it("says when the EMI goes back to the original one", () => {
    const original = Math.round(untouched.baseEmi);
    const { emi } = describeWith({
      overrides: { 5: { emi: 30_000 }, 11: { emi: original } },
    });

    expect(emi).toMatchObject({ current: original, since: 202612 });
  });

  it("keeps the EMI and lengthens the loan when only the rate rises", () => {
    const changes = describeWith({ overrides: { 12: { roi: 15 } } });

    expect(changes.emi.since).toBeNull();
    expect(changes.rate).toEqual({ original: 12, current: 15, since: 202701 });
    expect(changes.actualMonths).toBeGreaterThan(60);
    expect(changes.interestSaved).toBeLessThan(0);
  });

  it("measures the months and interest that prepayments save", () => {
    const changes = describeWith({
      prepaymentsByMonth: { "202606": 100_000, "202706": 100_000 },
    });

    expect(changes.prepaymentCount).toBe(2);
    expect(changes.actualMonths).toBeLessThan(60);
    expect(changes.interestSaved).toBeGreaterThan(0);
    expect(changes.actualEnd).toBeLessThan(changes.originalEnd as number);
  });

  it("counts extra money advanced, and what is left when the loan never closes", () => {
    const changes = describeWith({
      overrides: { 3: { disbursement: 200_000, emi: 5_000 } },
    });

    expect(changes.disbursed).toBe(200_000);
    expect(changes.unpaidBalance).toBeGreaterThan(0);
  });
});
