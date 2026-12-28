import {
  groupPurchases,
  parseHoldingsCsv,
  sortHoldings,
  splitCsvLine,
  csvCell,
  holdingsToCsv,
  yearRangePosition,
} from "@/sdk/finance/stocks";
import type { StockHolding, StockLot } from "@/types/StockTypes";

const lot = (
  id: string,
  date: string,
  invested: number,
  currentValue: number | null,
): StockLot => ({
  id,
  date,
  quantity: 1,
  price: invested,
  amount: invested,
  isGift: false,
  isIPO: false,
  openQuantity: 1,
  figures: {
    invested,
    currentValue,
    pnl: currentValue === null ? null : currentValue - invested,
    pnlPercent: null,
    daysHeld: 0,
    cagrPercent: null,
  },
});

const holding = (
  symbol: string,
  lots: StockLot[],
  figures: Partial<StockHolding["figures"]> = {},
): StockHolding => ({
  id: symbol,
  symbol,
  exchange: "NSE",
  name: null,
  notes: null,
  lots,
  sales: [],
  dividends: [],
  quote: null,
  figures: {
    quantity: 1,
    soldQuantity: 0,
    realisedPnl: 0,
    dividends: 0,
    totalReturn: null,
    xirrPercent: null,
    invested: 0,
    averagePrice: 0,
    lastPrice: null,
    previousClose: null,
    currentValue: null,
    pnl: null,
    pnlPercent: null,
    dayChange: null,
    dayChangePercent: null,
    totalDayChange: null,
    dayChangeOnInvestmentPercent: null,
    daysHeld: 0,
    cagrPercent: null,
    ...figures,
  },
  deletedAt: null,
  createdAt: "",
  updatedAt: "",
});

describe("groupPurchases", () => {
  const holdings = [
    holding("TCS", [
      lot("a", "2024-03-10", 10_000, 12_000),
      lot("b", "2025-06-01", 5_000, 4_000),
    ]),
    holding("INFY", [lot("c", "2025-06-20", 20_000, null)]),
  ];

  it("groups by year, newest first, summing the server's paise", () => {
    const groups = groupPurchases(holdings, "year");
    expect(groups.map((group) => group.key)).toEqual(["2025", "2024"]);
    expect(groups[1]).toMatchObject({
      invested: 10_000,
      currentValue: 12_000,
      pnl: 2_000,
      pnlPercent: 20,
    });
  });

  it("reports no value for a period that holds an unpriced purchase", () => {
    const [june] = groupPurchases(holdings, "month");
    expect(june).toMatchObject({
      key: "2025-06",
      invested: 25_000,
      currentValue: null,
      pnl: null,
    });
    expect(june?.rows.map((row) => row.symbol)).toEqual(["INFY", "TCS"]);
    expect(groupPurchases(holdings, "day")).toHaveLength(3);
  });
});

describe("sortHoldings", () => {
  it("sorts by a figure and keeps unpriced holdings last in both directions", () => {
    const items = [
      holding("A", [], { pnl: 50 }),
      holding("B", [], { pnl: null }),
      holding("C", [], { pnl: -10 }),
    ];
    expect(sortHoldings(items, "pnl", "desc").map((h) => h.symbol)).toEqual([
      "A",
      "C",
      "B",
    ]);
    expect(sortHoldings(items, "pnl", "asc").map((h) => h.symbol)).toEqual([
      "C",
      "A",
      "B",
    ]);
  });
});

describe("parseHoldingsCsv", () => {
  it("splits quoted cells", () => {
    expect(splitCsvLine('"M&M","1,200","say ""hi"""')).toEqual([
      "M&M",
      "1,200",
      'say "hi"',
    ]);
  });

  it("reads a Zerodha Console export below its preamble, in paise", () => {
    const csv = [
      "Holdings Statement as on 2026-12-15",
      "Client ID,AB1234",
      "",
      "Symbol,ISIN,Sector,Quantity Available,Quantity Discrepant,Average Price",
      'RELIANCE,INE002A01018,Energy,10,0,"1,250.55"',
      "INFY-EQ,INE009A01021,IT,4,0,1400",
      "BROKEN,,,abc,0,10",
      ",,,,,",
    ].join("\n");

    expect(parseHoldingsCsv(csv)).toEqual({
      recognised: true,
      rows: [
        { symbol: "RELIANCE", quantity: 10, price: 125_055 },
        { symbol: "INFY-EQ", quantity: 4, price: 140_000 },
      ],
      skippedLines: [7],
    });
  });

  it("reads Kite's headers and an optional exchange and date", () => {
    const csv =
      "Instrument,Qty.,Avg. cost,Exchange,Date\nTCS,2,3500.5,BSE,2024-01-02\n";
    expect(parseHoldingsCsv(csv).rows).toEqual([
      {
        symbol: "TCS",
        quantity: 2,
        price: 350_050,
        exchange: "BSE",
        date: "2024-01-02",
      },
    ]);
  });

  it("says so when the file has no recognisable header", () => {
    expect(parseHoldingsCsv("a,b,c\n1,2,3").recognised).toBe(false);
  });
});

describe("holdingsToCsv", () => {
  it("writes one row per holding in rupees and quotes awkward cells", () => {
    const csv = holdingsToCsv([
      holding("INFY", [], {
        quantity: 10,
        invested: 1_000_000,
        averagePrice: 100_000,
        lastPrice: 150_000,
        currentValue: 1_500_000,
        pnl: 500_000,
        pnlPercent: 50,
        realisedPnl: 12_345,
        xirrPercent: 21.5,
      }),
    ]).split("\r\n");
    expect(csv[0]).toMatch(/^Symbol,Exchange,Name,Quantity,Average price/);
    expect(csv[1]).toBe(
      "INFY,NSE,,10,1000.00,10000.00,1500.00,15000.00,5000.00,50,123.45,0.00,,21.5,,,0",
    );
    expect(csvCell('Tata, "Motors"')).toBe('"Tata, ""Motors"""');
  });

  it("places today's price inside the 52-week range", () => {
    const base = holding("A", [], { lastPrice: 150 });
    expect(yearRangePosition(base)).toBeNull();
    expect(
      yearRangePosition({
        ...base,
        quote: {
          lastPrice: 150,
          previousClose: null,
          dayHigh: null,
          dayLow: null,
          yearHigh: 200,
          yearLow: 100,
          marketTime: null,
          fetchedAt: "2026-12-16T00:00:00.000Z",
        },
      }),
    ).toBe(50);
  });
});
