import { formatDuration, formatValue, roundNice } from "./format";

const money = (amount: number, decimals = 0) => `₹${amount.toFixed(decimals)}`;

describe("engine formatting", () => {
  it("writes durations in years and months", () => {
    expect(formatDuration(0)).toBe("0 mos");
    expect(formatDuration(1)).toBe("1 mo");
    expect(formatDuration(12)).toBe("1 yr");
    expect(formatDuration(27)).toBe("2 yrs 3 mos");
  });

  it("formats each value kind", () => {
    expect(formatValue(1500, "money", money)).toBe("₹1500");
    expect(formatValue(12.5, "percent", money)).toBe("12.5%");
    expect(formatValue(14.8698, "percent", money)).toBe("14.87%");
    expect(formatValue(10, "percent", money)).toBe("10%");
    expect(formatValue(1, "years", money)).toBe("1 year");
    expect(formatValue(30, "months", money)).toBe("2 yrs 6 mos");
    expect(formatValue("Buy", "text", money)).toBe("Buy");
  });

  it("rounds scaled amounts to two significant figures", () => {
    expect(roundNice(10000)).toBe(10000);
    expect(roundNice(2468)).toBe(2500);
    expect(roundNice(31)).toBe(31);
    expect(roundNice(0)).toBe(0);
  });
});
