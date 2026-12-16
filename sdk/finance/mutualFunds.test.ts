import {
  formatNav,
  formatUnits,
  parseFundHoldingsCsv,
} from "@/sdk/finance/mutualFunds";

describe("parseFundHoldingsCsv", () => {
  it("reads a Coin-style export with ISIN, units and average NAV", () => {
    const parsed = parseFundHoldingsCsv(
      [
        "Symbol,ISIN,Quantity Available,Average Price,Previous Closing Price",
        '"Parag Parikh Flexi Cap Fund - Direct Plan, Growth",INF879O01027,"1,234.5678",55.25,80.1',
        "Broken,XYZ,10,10,10",
      ].join("\n"),
    );
    expect(parsed.recognised).toBe(true);
    expect(parsed.rows).toEqual([
      { isin: "INF879O01027", units: 1234.568, amount: 6_820_987 },
    ]);
    expect(parsed.skippedLines).toEqual([3]);
  });

  it("reads a statement-style file with a scheme code and cost value", () => {
    const parsed = parseFundHoldingsCsv(
      "Scheme Code,Scheme Name,Closing Unit Balance,Cost Value,Date\n122639,Flexi,100,5000,2024-01-08",
    );
    expect(parsed.rows).toEqual([
      { schemeCode: "122639", units: 100, amount: 500_000, date: "2024-01-08" },
    ]);
  });

  it("says when the columns are not there", () => {
    expect(parseFundHoldingsCsv("Name,Value\nA,1").recognised).toBe(false);
  });
});

describe("formats", () => {
  it("prints units to three places and NAVs in rupees", () => {
    expect(formatUnits(1234.5)).toBe("1,234.500");
    expect(formatNav(80.1234)).toBe("₹80.1234");
    expect(formatNav(null)).toBe("-");
  });
});
