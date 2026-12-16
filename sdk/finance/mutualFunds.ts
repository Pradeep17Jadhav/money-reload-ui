import { splitCsvLine } from "@/sdk/finance/stocks";
import type { FundImportRow } from "@/types/MutualFundTypes";

/** Pure helpers for mutual funds: number formats and the holdings-file parser. */

/** Units to three decimals, the way statements print them. */
export const formatUnits = (units: number): string =>
  units.toLocaleString("en-IN", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  });

/** A NAV in rupees, to four decimals. */
export const formatNav = (nav: number | null | undefined): string =>
  nav === null || nav === undefined
    ? "-"
    : `₹${nav.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 4,
      })}`;

const normaliseHeader = (cell: string) =>
  cell.toLowerCase().replace(/[^a-z]/g, "");

/** Header spellings in Zerodha Coin/Console, CAMS/KFintech statements and plain files. */
const ISIN_HEADERS = ["isin", "isinno", "isincode"];
const CODE_HEADERS = ["schemecode", "amficode", "code"];
const UNITS_HEADERS = [
  "quantityavailable",
  "units",
  "closingunitbalance",
  "closingbalance",
  "balanceunits",
  "unitbalance",
  "quantity",
  "qty",
];
const COST_HEADERS = [
  "invested",
  "investedvalue",
  "investedamount",
  "costvalue",
  "totalcost",
  "purchasecost",
  "cost",
  "amount",
];
const AVERAGE_HEADERS = [
  "averageprice",
  "avgnav",
  "averagenav",
  "avgcost",
  "avgprice",
];
const DATE_HEADERS = ["date", "purchasedate", "investmentdate"];

const findColumn = (headers: string[], names: string[]) =>
  names.map((name) => headers.indexOf(name)).find((index) => index >= 0) ?? -1;

const parseNumber = (cell: string | undefined): number | null => {
  if (cell === undefined || cell.trim() === "") return null;
  const value = Number(cell.replace(/[,₹\s]/g, ""));
  return Number.isFinite(value) ? value : null;
};

const ISIN_PATTERN = /^IN[A-Z0-9]{10}$/;

export type ParsedFundImport = {
  rows: FundImportRow[];
  skippedLines: number[];
  recognised: boolean;
};

/**
 * Read a mutual fund holdings table (rows of cells from a CSV or an Excel sheet). Needs an
 * ISIN or scheme code column, a units column, and either the amount invested or the average
 * NAV. Units are rounded to three decimals and money becomes paise. Lines are 1-based.
 */
export const parseFundHoldingsRows = (table: string[][]): ParsedFundImport => {
  const headerIndex = table.findIndex((cells) => {
    const headers = cells.map(normaliseHeader);
    return (
      (findColumn(headers, ISIN_HEADERS) >= 0 ||
        findColumn(headers, CODE_HEADERS) >= 0) &&
      findColumn(headers, UNITS_HEADERS) >= 0 &&
      (findColumn(headers, COST_HEADERS) >= 0 ||
        findColumn(headers, AVERAGE_HEADERS) >= 0)
    );
  });
  if (headerIndex < 0) return { rows: [], skippedLines: [], recognised: false };

  const headers = (table[headerIndex] ?? []).map(normaliseHeader);
  const isinAt = findColumn(headers, ISIN_HEADERS);
  const codeAt = findColumn(headers, CODE_HEADERS);
  const unitsAt = findColumn(headers, UNITS_HEADERS);
  const costAt = findColumn(headers, COST_HEADERS);
  const averageAt = findColumn(headers, AVERAGE_HEADERS);
  const dateAt = findColumn(headers, DATE_HEADERS);

  const rows: FundImportRow[] = [];
  const skippedLines: number[] = [];
  for (let index = headerIndex + 1; index < table.length; index += 1) {
    const cells = (table[index] ?? []).map((cell) => cell.trim());
    if (cells.every((cell) => cell === "")) continue;
    const isin = (cells[isinAt] ?? "").toUpperCase();
    const code = cells[codeAt] ?? "";
    const units = parseNumber(cells[unitsAt]);
    const cost = parseNumber(cells[costAt]);
    const average = parseNumber(cells[averageAt]);
    const amount =
      cost !== null && cost > 0
        ? cost
        : average !== null && units !== null
          ? average * units
          : null;
    const identified = ISIN_PATTERN.test(isin) || /^\d{3,8}$/.test(code);
    if (
      !identified ||
      units === null ||
      units <= 0 ||
      amount === null ||
      amount <= 0
    ) {
      skippedLines.push(index + 1);
      continue;
    }
    const date = cells[dateAt] ?? "";
    rows.push({
      ...(ISIN_PATTERN.test(isin) ? { isin } : { schemeCode: code }),
      units: Math.round(units * 1000) / 1000,
      amount: Math.round(amount * 100),
      ...(/^\d{4}-\d{2}-\d{2}$/.test(date) ? { date } : {}),
    });
  }
  return { rows, skippedLines, recognised: true };
};

/** {@link parseFundHoldingsRows} for the text of a CSV file. */
export const parseFundHoldingsCsv = (text: string): ParsedFundImport =>
  parseFundHoldingsRows(
    text
      .replace(/^\uFEFF/, "")
      .split(/\r?\n/)
      .map(splitCsvLine),
  );
