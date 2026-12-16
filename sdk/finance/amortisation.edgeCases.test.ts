import dayjs from "dayjs";
import {
  buildAmortisation,
  calculateEmi,
  resolveOverride,
} from "@/sdk/finance/amortisation";
import type { AmortisationInput } from "@/sdk/finance/amortisation";
import type { AmortisationOverrides } from "@/types/Loan/LoanTypes";

const BASE_DATE = dayjs("2026-01-01");

const build = (input: Partial<AmortisationInput> = {}) =>
  buildAmortisation({
    loanAmount: 100_000,
    rateOfInterest: 12,
    tenureMonths: 12,
    baseDate: BASE_DATE,
    prepaymentsByMonth: {},
    overrides: {},
    ...input,
  });

const BASE_EMI = calculateEmi(100_000, 12, 12);

describe("an instalment smaller than the month's interest", () => {
  it("reports negative principal and grows the balance", () => {
    /*
     * Characterisation, not an endorsement: the schedule takes `emi - interest` as principal
     * without clamping it at zero, and then subtracts that negative from the balance. With a
     * 100 EMI against 1,000 of interest the "principal paid" is -900 and the loan grows.
     */
    const { monthlyRows } = build({ overrides: { 0: { emi: 100 } } });

    expect(monthlyRows[0].interestPaid).toBe(1_000);
    expect(monthlyRows[0].principalPaid).toBe(-900);
    expect(monthlyRows[0].totalPaid).toBe(100);
    expect(monthlyRows[0].balance).toBe(100_900);
    expect(monthlyRows[0].loanPaidPercent).toBe(-0.9);

    // It carries on in later months, since the tiny EMI is a standing instruction.
    expect(monthlyRows[1].interestPaid).toBe(1_009);
    expect(monthlyRows[1].balance).toBeGreaterThan(monthlyRows[0].balance);
  });
});

describe("a prepayment and a disbursement in the same month", () => {
  it("adds the disbursement before charging interest, then takes the prepayment off", () => {
    const overrides: AmortisationOverrides = {
      0: { prepayment: 10_000, disbursement: 50_000 },
    };
    const row = build({ overrides }).monthlyRows[0];

    // Interest is on 1,50,000, not on the sanctioned 1,00,000.
    expect(row.disbursements).toBe(50_000);
    expect(row.interestPaid).toBe(1_500);
    expect(row.prepayments).toBe(10_000);
    expect(row.principalPaid).toBe(Math.round(BASE_EMI - 1_500));
    expect(row.totalPaid).toBe(Math.round(BASE_EMI + 10_000));
    expect(row.balance).toBe(Math.round(150_000 - (BASE_EMI - 1_500) - 10_000));
  });

  it("caps the reported prepayment but still subtracts the full amount from the balance", () => {
    /*
     * Characterisation of a real seam: `prepayment` is capped at what is still owed, but the
     * balance is reduced by `availablePrepayment`, the uncapped figure. Both are observable in
     * the same row, so the row does not add up.
     */
    const schedule = build({
      overrides: { 0: { prepayment: 200_000, disbursement: 50_000 } },
    });
    const row = schedule.monthlyRows[0];

    expect(row.prepayments).toBe(Math.round(150_000 - (BASE_EMI - 1_500)));
    expect(row.totalPaid).toBe(150_000 + 1_500);
    expect(row.balance).toBe(0);
    expect(schedule.monthlyRows).toHaveLength(1);
  });
});

describe("a full thirty-year tenure", () => {
  const long = () =>
    build({
      loanAmount: 1_000_000,
      rateOfInterest: 8,
      tenureMonths: 360,
    });

  it("produces 360 monthly rows and 30 yearly rows", () => {
    const { monthlyRows, yearlyRows, baseEmi } = long();

    expect(monthlyRows).toHaveLength(360);
    expect(yearlyRows).toHaveLength(30);
    expect(baseEmi).toBeCloseTo(7_337.65, 2);
    expect(monthlyRows[0].emi).toBe(Math.round(baseEmi));
    expect(monthlyRows[359].monthIndex).toBe(359);
    expect(monthlyRows[359].balance).toBe(0);
  });

  it("keeps the yearly rows summing to the monthly displayed total", () => {
    const { monthlyRows, yearlyRows, totals } = long();
    const monthlyTotal = monthlyRows.reduce(
      (sum, row) => sum + row.totalPaid,
      0,
    );
    const yearlyTotal = yearlyRows.reduce((sum, row) => sum + row.totalPaid, 0);

    expect(yearlyTotal).toBe(monthlyTotal);
    // The summary is built from separately rounded interest and principal columns, not from the
    // displayed total column; the two ways of adding up are asserted in the next test.
    expect(totals.totalPayment).toBe(
      totals.interestPaid + totals.principalPaid + totals.totalPrepayments,
    );
  });

  it("keeps the summary exact to the rupee over thirty years", () => {
    const { baseEmi, monthlyRows, totals } = long();
    const exactTotal = baseEmi * 360;
    const displayedTotal = monthlyRows.reduce(
      (sum, row) => sum + row.totalPaid,
      0,
    );

    // The principal, interest and prepayment columns are rounded on their running totals, so
    // they add up to the exact figures: the summary sits within a rupee of the exact total and
    // the principal column adds up to the whole loan. The per-row "total paid" column is still
    // each instalment rounded on its own, which is what the borrower actually pays each month.
    expect(displayedTotal).toBe(2_641_680);
    expect(Math.abs(totals.totalPayment - exactTotal)).toBeLessThanOrEqual(1);
    expect(totals.principalPaid).toBe(1_000_000);
    expect(monthlyRows.reduce((sum, row) => sum + row.principalPaid, 0)).toBe(
      1_000_000,
    );
    expect(totals.timesPaid).toBe(2.64);
  });
});

describe("month indices beyond the tenure", () => {
  it("resolves an override at any month asked for, even past the last instalment", () => {
    expect(resolveOverride({ 2: { emi: 500 } }, 359)?.emi).toBe(500);
    expect(resolveOverride({ 400: { emi: 500 } }, 401)?.emi).toBe(500);
    expect(resolveOverride({ 400: { emi: 500 } }, 399)).toBeUndefined();
  });

  it("does not run an override keyed past the last month of the schedule", () => {
    const plain = build();
    const beyond = build({ overrides: { 400: { emi: 1 } } });

    expect(beyond.monthlyRows).toEqual(plain.monthlyRows);
    expect(build({ overrides: { 12: { roi: 20 } } }).monthlyRows).toEqual(
      plain.monthlyRows,
    );
  });
});

describe("zero and extreme schedules", () => {
  it.each([
    {
      name: "a zero rate splits the loan into equal instalments",
      loanAmount: 100_000,
      rateOfInterest: 0,
      tenureMonths: 12,
      expectedEmi: 100_000 / 12,
      exactEmi: true,
      expectedRows: 12,
      firstInterest: 0,
      firstBalance: 91_667,
    },
    {
      name: "a zero loan stops after its first row",
      loanAmount: 0,
      rateOfInterest: 12,
      tenureMonths: 12,
      expectedEmi: 0,
      exactEmi: true,
      // The balance starts at zero, so the schedule breaks after the first month.
      expectedRows: 1,
      firstInterest: 0,
      firstBalance: 0,
    },
    {
      name: "a hundred percent annual rate still repays over the term",
      loanAmount: 100_000,
      rateOfInterest: 100,
      tenureMonths: 12,
      // 100% a year is 8.33% a month, and the reducing-balance instalment is Rs 13,499.58.
      expectedEmi: 13_499.576988283128,
      exactEmi: false,
      expectedRows: 12,
      firstInterest: 8_333,
      firstBalance: 94_834,
    },
  ])(
    "$name",
    ({
      loanAmount,
      rateOfInterest,
      tenureMonths,
      expectedEmi,
      exactEmi,
      expectedRows,
      firstInterest,
      firstBalance,
    }) => {
      const schedule = build({ loanAmount, rateOfInterest, tenureMonths });

      if (exactEmi) {
        expect(schedule.baseEmi).toBe(expectedEmi);
      } else {
        expect(schedule.baseEmi).toBeCloseTo(expectedEmi, 6);
      }
      expect(schedule.monthlyRows).toHaveLength(expectedRows);
      expect(schedule.monthlyRows[0].interestPaid).toBe(firstInterest);
      expect(schedule.monthlyRows[0].balance).toBe(firstBalance);
      expect(schedule.totals.totalPayment).toBeGreaterThanOrEqual(0);

      // Every row carries a real number, and the last row closes the loan at zero.
      expect(
        schedule.monthlyRows.every(({ balance }) => Number.isFinite(balance)),
      ).toBe(true);
      expect(
        schedule.monthlyRows[schedule.monthlyRows.length - 1].balance,
      ).toBe(0);
    },
  );
});

describe("timesPaid with an additional disbursement", () => {
  it("measures the multiple against the sanctioned amount, not the advanced one", () => {
    const disbursement = 50_000;
    const { totals } = build({ overrides: { 0: { disbursement } } });

    expect(totals.totalPayment).toBe(
      totals.interestPaid + totals.principalPaid + totals.totalPrepayments,
    );
    expect(totals.timesPaid).toBe(
      Number((totals.totalPayment / 100_000).toFixed(2)),
    );
    // The borrower was advanced 1,50,000 in all, but the denominator never grows with it.
    expect(Number((totals.totalPayment / 150_000).toFixed(2))).not.toBe(
      totals.timesPaid,
    );
    // The extra 50,000 is repaid on the same EMI, in months past the 12-month tenure.
    expect(totals.monthsPaid).toBeGreaterThan(12);
  });
});

describe("a schedule run on a typed EMI", () => {
  it("repays exactly the loan, with a smaller final instalment", () => {
    const { monthlyRows, totals, unpaidBalance } = build({
      loanAmount: 500_000,
      rateOfInterest: 6.5,
      tenureMonths: 240,
      emi: 3_728,
    });

    expect(unpaidBalance).toBe(0);
    expect(totals.principalPaid).toBe(500_000);
    expect(monthlyRows.length).toBeLessThanOrEqual(240);
    expect(monthlyRows[monthlyRows.length - 1].totalPaid).toBeLessThan(3_728);
  });
});
