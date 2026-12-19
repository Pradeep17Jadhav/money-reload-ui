import type {
  StockExchange,
  StockHolding,
  StockImportRow,
  StockLot,
} from "@/types/StockTypes";

/**
 * Pure helpers for the stocks screens. The server values every holding and lot; this module
 * only regroups those figures (by purchase day, month or year) and turns a broker export into
 * import rows. No money is re-derived here except by summing the server's own integer paise.
 */

export type PurchasePeriod = "day" | "month" | "year";

export type PurchaseGroupRow = {
  holdingId: string;
  symbol: string;
  exchange: StockExchange;
  lot: StockLot;
};

export type PurchaseGroup = {
  /** `2025-06-01`, `2025-06` or `2025`; sorts newest first as a string. */
  key: string;
  rows: PurchaseGroupRow[];
  quantity: number;
  invested: number;
  /** `null` when any purchase in the group has no market price. */
  currentValue: number | null;
  pnl: number | null;
  pnlPercent: number | null;
};

const PERIOD_KEY_LENGTH: Record<PurchasePeriod, number> = {
  day: 10,
  month: 7,
  year: 4,
};

const percent = (part: number, whole: number): number | null =>
  whole === 0 ? null : Math.round((part / whole) * 10_000) / 100;

/** Every purchase across the portfolio, grouped by when it was made, newest first. */
export const groupPurchases = (
  holdings: readonly StockHolding[],
  period: PurchasePeriod,
): PurchaseGroup[] => {
  const groups = new Map<string, PurchaseGroupRow[]>();
  for (const holding of holdings) {
    for (const lot of holding.lots) {
      const key = lot.date.slice(0, PERIOD_KEY_LENGTH[period]);
      const rows = groups.get(key) ?? [];
      rows.push({
        holdingId: holding.id,
        symbol: holding.symbol,
        exchange: holding.exchange,
        lot,
      });
      groups.set(key, rows);
    }
  }

  return [...groups.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([key, rows]) => {
      const invested = rows.reduce(
        (sum, row) => sum + row.lot.figures.invested,
        0,
      );
      const priced = rows.every((row) => row.lot.figures.currentValue !== null);
      const currentValue = priced
        ? rows.reduce(
            (sum, row) => sum + (row.lot.figures.currentValue ?? 0),
            0,
          )
        : null;
      const pnl = currentValue === null ? null : currentValue - invested;
      return {
        key,
        rows: [...rows].sort((a, b) => a.symbol.localeCompare(b.symbol)),
        quantity: rows.reduce((sum, row) => sum + row.lot.quantity, 0),
        invested,
        currentValue,
        pnl,
        pnlPercent: pnl === null ? null : percent(pnl, invested),
      };
    });
};

export type SortableStockColumn =
  | "symbol"
  | "quantity"
  | "invested"
  | "currentValue"
  | "pnl"
  | "pnlPercent"
  | "dayChangePercent"
  | "totalDayChange"
  | "daysHeld"
  | "xirrPercent"
  | "realisedPnl"
  | "totalReturn";

/** Sort holdings by a column; holdings without a value for it always go last. */
export const sortHoldings = (
  holdings: readonly StockHolding[],
  column: SortableStockColumn,
  direction: "asc" | "desc",
): StockHolding[] => {
  const sign = direction === "asc" ? 1 : -1;
  return [...holdings].sort((a, b) => {
    if (column === "symbol") {
      return sign * a.symbol.localeCompare(b.symbol);
    }
    const left = a.figures[column];
    const right = b.figures[column];
    if (left === null && right === null)
      return a.symbol.localeCompare(b.symbol);
    if (left === null) return 1;
    if (right === null) return -1;
    return sign * (left - right) || a.symbol.localeCompare(b.symbol);
  });
};

/** One CSV line into cells, honouring double quotes and `""` escapes. */
export const splitCsvLine = (line: string): string[] => {
  const cells: string[] = [];
  let current = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quoted) {
      if (char === '"' && line[index + 1] === '"') {
        current += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        current += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      cells.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current.trim());
  return cells;
};

const normaliseHeader = (cell: string) =>
  cell.toLowerCase().replace(/[^a-z]/g, "");

/** Header spellings used by Zerodha Console and Kite holdings exports, and plain files. */
const SYMBOL_HEADERS = ["symbol", "instrument", "tradingsymbol", "stock"];
const QUANTITY_HEADERS = ["quantityavailable", "qty", "quantity"];
const PRICE_HEADERS = [
  "averageprice",
  "avgcost",
  "avgprice",
  "buyprice",
  "price",
];
const EXCHANGE_HEADERS = ["exchange"];
const DATE_HEADERS = ["date", "buydate", "purchasedate"];

const findColumn = (headers: string[], names: string[]) =>
  names.map((name) => headers.indexOf(name)).find((index) => index >= 0) ?? -1;

export type ParsedImport = {
  rows: StockImportRow[];
  /** Data lines that could not be read, 1-based, for the preview. */
  skippedLines: number[];
  /** `false` when no header with a symbol, quantity and price column was found. */
  recognised: boolean;
};

const parseNumber = (cell: string | undefined): number | null => {
  if (cell === undefined) return null;
  const value = Number(cell.replace(/[,₹\s]/g, ""));
  return Number.isFinite(value) ? value : null;
};

/**
 * Read a broker holdings export already split into rows of cells (from a CSV or an Excel
 * sheet): Zerodha Console, Kite holdings, or any table with Symbol, Quantity and Average Price
 * columns. Prices become integer paise; an `-EQ` style series suffix is left for the server
 * to strip. Lines are reported 1-based.
 */
export const parseHoldingsRows = (table: string[][]): ParsedImport => {
  const headerIndex = table.findIndex((cells) => {
    const headers = cells.map(normaliseHeader);
    return (
      findColumn(headers, SYMBOL_HEADERS) >= 0 &&
      findColumn(headers, QUANTITY_HEADERS) >= 0 &&
      findColumn(headers, PRICE_HEADERS) >= 0
    );
  });
  if (headerIndex < 0) {
    return { rows: [], skippedLines: [], recognised: false };
  }

  const headers = (table[headerIndex] ?? []).map(normaliseHeader);
  const symbolAt = findColumn(headers, SYMBOL_HEADERS);
  const quantityAt = findColumn(headers, QUANTITY_HEADERS);
  const priceAt = findColumn(headers, PRICE_HEADERS);
  const exchangeAt = findColumn(headers, EXCHANGE_HEADERS);
  const dateAt = findColumn(headers, DATE_HEADERS);

  const rows: StockImportRow[] = [];
  const skippedLines: number[] = [];
  for (let index = headerIndex + 1; index < table.length; index += 1) {
    const cells = (table[index] ?? []).map((cell) => cell.trim());
    if (cells.every((cell) => cell === "")) continue;
    const symbol = (cells[symbolAt] ?? "").toUpperCase();
    const quantity = parseNumber(cells[quantityAt]);
    const price = parseNumber(cells[priceAt]);
    if (
      !symbol ||
      quantity === null ||
      price === null ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      price < 0
    ) {
      skippedLines.push(index + 1);
      continue;
    }
    const exchange = (cells[exchangeAt] ?? "").toUpperCase();
    const date = cells[dateAt] ?? "";
    rows.push({
      symbol,
      quantity,
      price: Math.round(price * 100),
      ...(exchange === "NSE" || exchange === "BSE" ? { exchange } : {}),
      ...(/^\d{4}-\d{2}-\d{2}$/.test(date) ? { date } : {}),
    });
  }
  return { rows, skippedLines, recognised: true };
};

/** {@link parseHoldingsRows} for the text of a CSV export. */
export const parseHoldingsCsv = (text: string): ParsedImport =>
  parseHoldingsRows(
    text
      .replace(/^\uFEFF/, "")
      .split(/\r?\n/)
      .map(splitCsvLine),
  );

/** One CSV cell: quoted when it holds a comma, quote or line break. */
export const csvCell = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined) return "";
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** Rows of cells into CSV text (CRLF, as spreadsheets expect). */
export const toCsv = (
  rows: readonly (readonly (string | number | null | undefined)[])[],
): string => rows.map((row) => row.map(csvCell).join(",")).join("\r\n");

const rupees = (paise: number | null) =>
  paise === null ? null : (paise / 100).toFixed(2);

/**
 * Holdings as a spreadsheet: one row per holding with plain numbers (rupees, two decimals),
 * so the file opens cleanly in Excel or Sheets. Fully sold holdings are included.
 */
export const holdingsToCsv = (holdings: readonly StockHolding[]): string =>
  toCsv([
    [
      "Symbol",
      "Exchange",
      "Name",
      "Quantity",
      "Average price",
      "Invested",
      "Last price",
      "Current value",
      "Unrealised P&L",
      "Unrealised %",
      "Realised P&L",
      "Dividends",
      "Total return",
      "XIRR %",
      "52W low",
      "52W high",
      "Days held",
    ],
    ...holdings.map((holding) => [
      holding.symbol,
      holding.exchange,
      holding.name,
      holding.figures.quantity,
      rupees(holding.figures.averagePrice),
      rupees(holding.figures.invested),
      rupees(holding.figures.lastPrice),
      rupees(holding.figures.currentValue),
      rupees(holding.figures.pnl),
      holding.figures.pnlPercent,
      rupees(holding.figures.realisedPnl),
      rupees(holding.figures.dividends),
      rupees(holding.figures.totalReturn),
      holding.figures.xirrPercent,
      rupees(holding.quote?.yearLow ?? null),
      rupees(holding.quote?.yearHigh ?? null),
      holding.figures.daysHeld,
    ]),
  ]);

/** Where today's price sits between the 52-week low (0) and high (100), or `null`. */
export const yearRangePosition = (holding: StockHolding): number | null => {
  const low = holding.quote?.yearLow;
  const high = holding.quote?.yearHigh;
  const last = holding.figures.lastPrice;
  if (low == null || high == null || last === null || high <= low) return null;
  return Math.min(100, Math.max(0, ((last - low) / (high - low)) * 100));
};
