import {
  billDateFor,
  formatFrequency,
  frequencyDayOf,
  monthlyEquivalent,
  ordinal,
  yearlyEquivalent,
} from "./recurring";

describe("recurring cost helpers", () => {
  it("keeps a monthly amount as is", () => {
    expect(monthlyEquivalent(64900, "monthly")).toBe(64900);
  });

  it("spreads yearly and quarterly amounts across months", () => {
    expect(monthlyEquivalent(120000, "yearly")).toBe(10000);
    expect(monthlyEquivalent(30000, "quarterly")).toBe(10000);
    expect(monthlyEquivalent(60000, "half_yearly")).toBe(10000);
  });

  it("scales weekly amounts up and rounds to whole paise", () => {
    expect(monthlyEquivalent(1000, "weekly")).toBe(4333);
    expect(monthlyEquivalent(1000, "biweekly")).toBe(2167);
  });

  it("treats an unknown frequency as monthly", () => {
    expect(monthlyEquivalent(500, "fortnightly-ish")).toBe(500);
  });

  it("annualises an amount", () => {
    expect(yearlyEquivalent(64900, "monthly")).toBe(778800);
    expect(yearlyEquivalent(1000, "weekly")).toBe(52000);
  });

  it("formats a frequency for display", () => {
    expect(formatFrequency("half_yearly")).toBe("Half yearly");
    expect(formatFrequency("monthly")).toBe("Monthly");
  });
});

describe("recurring dates", () => {
  it.each([
    ["2026-01-10", 3, undefined, "2026-01-03"],
    ["2026-01-05", 25, undefined, "2025-12-25"],
    ["2026-03-05", 31, undefined, "2026-02-28"],
    // Due on the 31st, which February does not have: still a bill of the same month.
    ["2026-02-28", 30, 31, "2026-02-28"],
  ])("puts the bill due on %s with bill day %s on its date", (due, billDay, dueDay, expected) => {
    expect(billDateFor(due, billDay, dueDay)).toBe(expected);
  });

  it("reads the due day off a date", () => {
    expect(frequencyDayOf("2026-01-31", "quarterly")).toBe(31);
    // 4 January 2026 is a Sunday.
    expect(frequencyDayOf("2026-01-04", "weekly")).toBe(1);
    expect(frequencyDayOf("2026-01-10", "biweekly")).toBe(7);
    expect(frequencyDayOf("2026-01-10", "daily")).toBeNull();
  });

  it("writes a day with its ending", () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 30, 31].map(ordinal)).toEqual([
      "1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "22nd", "30th", "31st",
    ]);
  });
});
