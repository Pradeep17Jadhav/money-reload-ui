import { toCsv } from "@/sdk/finance/stocks";
import type { CapitalGainsYear, HistoryPoint } from "@/types/PortfolioTypes";

/** Pure helpers for the cross-portfolio views. */

/** Growth of the portfolio and of the benchmark over the range, as returns on what went in. */
export const compareWithBenchmark = (
  points: readonly HistoryPoint[],
): { portfolio: number; benchmark: number | null } | null => {
  const last = points[points.length - 1];
  if (!last || last.invested <= 0) return null;
  return {
    portfolio: last.value - last.invested,
    benchmark: last.benchmark === null ? null : last.benchmark - last.invested,
  };
};

const rupees = (paise: number) => (paise / 100).toFixed(2);

/** A year's realised gains as a spreadsheet, one row per matched sale, for the tax return. */
export const gainsYearToCsv = (year: CapitalGainsYear): string =>
  toCsv([
    [
      "Type",
      "Code",
      "Name",
      "Asset class",
      "Bought",
      "Sold",
      "Quantity",
      "Cost",
      "Proceeds",
      "Gain",
      "Term",
    ],
    ...year.entries.map((entry) => [
      entry.kind === "stock" ? "Stock" : "Mutual fund",
      entry.code,
      entry.name,
      entry.assetClass === "equity" ? "Equity" : "Other",
      entry.buyDate,
      entry.sellDate,
      entry.quantity,
      rupees(entry.cost),
      rupees(entry.proceeds),
      rupees(entry.gain),
      entry.longTerm ? "Long term" : "Short term",
    ]),
  ]);
