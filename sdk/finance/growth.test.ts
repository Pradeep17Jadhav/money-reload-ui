import { growthSchedule } from "./growth";
import {
  fixedDepositValue,
  lumpsumValue,
  recurringDepositValue,
  sipValue,
} from "./returns";

const tenure = (years: number, months = 0, days = 0) => ({
  years,
  months,
  days,
});

describe("growthSchedule", () => {
  it("ends on exactly the SIP maturity the calculator quotes", () => {
    const rows = growthSchedule({
      kind: "sip",
      amount: 10000,
      rate: 12,
      tenure: tenure(10),
    });
    expect(rows).toHaveLength(10);
    expect(rows[9].value).toBe(
      sipValue({ monthlyAmount: 10000, rate: 12, tenure: tenure(10) }),
    );
    expect(rows[9].invested).toBe(1200000);
    expect(rows[0].invested).toBe(120000);
    // Value grows every year.
    rows
      .slice(1)
      .forEach((row, i) => expect(row.value).toBeGreaterThan(rows[i].value));
  });

  it("counts step-ups and an opening amount in what was invested", () => {
    const rows = growthSchedule({
      kind: "sip",
      amount: 1000,
      initialAmount: 5000,
      rate: 10,
      tenure: tenure(2),
      stepUpPercent: 10,
    });
    expect(rows[0].invested).toBe(5000 + 12000);
    expect(rows[1].invested).toBe(5000 + 12000 + 13200);
    expect(rows[1].value).toBe(
      sipValue({
        monthlyAmount: 1000,
        initialAmount: 5000,
        rate: 10,
        tenure: tenure(2),
        stepUpPercent: 10,
      }),
    );
  });

  it("adds a final part year that matches the FD maturity", () => {
    const rows = growthSchedule({
      kind: "fd",
      amount: 100000,
      rate: 7,
      tenure: tenure(2, 6),
    });
    expect(rows.map((row) => row.months)).toEqual([12, 24, 30]);
    expect(rows[2].value).toBe(
      fixedDepositValue({
        amount: 100000,
        rate: 7,
        tenure: tenure(2, 6),
        compoundingsPerYear: 4,
      }),
    );
    expect(rows.every((row) => row.invested === 100000)).toBe(true);
  });

  it("matches the lumpsum (monthly) and RD (quarterly) figures", () => {
    const lump = growthSchedule({
      kind: "lumpsum",
      amount: 50000,
      rate: 9,
      tenure: tenure(5),
    });
    expect(lump[4].value).toBe(
      lumpsumValue({
        amount: 50000,
        rate: 9,
        tenure: tenure(5),
        compoundingsPerYear: 12,
      }),
    );
    const rd = growthSchedule({
      kind: "rd",
      amount: 2000,
      rate: 6.5,
      tenure: tenure(3),
    });
    expect(rd[2].value).toBe(
      recurringDepositValue({
        monthlyAmount: 2000,
        rate: 6.5,
        tenure: tenure(3),
        compoundingsPerYear: 4,
      }),
    );
    expect(rd[2].gain).toBe(rd[2].value - 72000);
  });

  it("returns nothing for an empty or invalid input", () => {
    expect(
      growthSchedule({ kind: "sip", amount: 0, rate: 12, tenure: tenure(5) }),
    ).toEqual([]);
    expect(
      growthSchedule({
        kind: "fd",
        amount: 1000,
        rate: NaN,
        tenure: tenure(5),
      }),
    ).toEqual([]);
    expect(
      growthSchedule({ kind: "fd", amount: 1000, rate: 5, tenure: tenure(0) }),
    ).toEqual([]);
  });
});
