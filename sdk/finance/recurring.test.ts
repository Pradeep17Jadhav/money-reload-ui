import {
  formatFrequency,
  monthlyEquivalent,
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
