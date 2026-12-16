/**
 * Wire shapes for `/stocks`. Every money figure is integer paise; percentages are plain
 * numbers with two decimals. Everything under `figures` is computed by the server and is
 * never sent back.
 */

export type StockExchange = "NSE" | "BSE";

export type StockLotFigures = {
  invested: number;
  currentValue: number | null;
  pnl: number | null;
  pnlPercent: number | null;
  daysHeld: number;
  cagrPercent: number | null;
};

export type StockLot = {
  id: string;
  /** `YYYY-MM-DD`. */
  date: string;
  quantity: number;
  /** Per-share cost in paise (derived from `amount`). */
  price: number;
  /** Total cost in paise. */
  amount: number;
  isGift: boolean;
  isIPO: boolean;
  figures: StockLotFigures;
};

export type StockQuote = {
  lastPrice: number;
  previousClose: number | null;
  dayHigh: number | null;
  dayLow: number | null;
  yearHigh: number | null;
  yearLow: number | null;
  marketTime: string | null;
  fetchedAt: string;
  /** The feed could not refresh this price; it is the last one known. */
  stale: boolean;
};

export type StockHoldingFigures = {
  quantity: number;
  invested: number;
  averagePrice: number;
  lastPrice: number | null;
  previousClose: number | null;
  currentValue: number | null;
  pnl: number | null;
  pnlPercent: number | null;
  dayChange: number | null;
  dayChangePercent: number | null;
  totalDayChange: number | null;
  dayChangeOnInvestmentPercent: number | null;
  daysHeld: number;
  cagrPercent: number | null;
};

export type StockHolding = {
  id: string;
  symbol: string;
  exchange: StockExchange;
  name: string | null;
  notes: string | null;
  lots: StockLot[];
  quote: StockQuote | null;
  figures: StockHoldingFigures;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type RankedHolding = {
  id: string;
  symbol: string;
  exchange: StockExchange;
  name: string | null;
  invested: number;
  currentValue: number;
  pnl: number;
  pnlPercent: number | null;
  totalDayChange: number | null;
  dayChangePercent: number | null;
};

export type PortfolioSummary = {
  holdingsCount: number;
  pricedCount: number;
  unpricedCount: number;
  invested: number;
  pricedInvested: number;
  currentValue: number;
  pnl: number;
  pnlPercent: number | null;
  dayChange: number;
  dayChangePercent: number | null;
  advancers: number;
  decliners: number;
  unchanged: number;
  gainsToday: number;
  lossesToday: number;
  topGainers: RankedHolding[];
  topLosers: RankedHolding[];
  topProfits: RankedHolding[];
  topLosses: RankedHolding[];
  quotesAsOf: string | null;
  stale: boolean;
};

export type StockPortfolio = {
  items: StockHolding[];
  summary: PortfolioSummary;
};

export type MarketIndex = {
  symbol: string;
  name: string | null;
  lastPrice: number;
  previousClose: number | null;
  change: number | null;
  changePercent: number | null;
  marketTime: string | null;
  fetchedAt: string;
  stale: boolean;
};

export type SymbolMatch = {
  symbol: string;
  exchange: StockExchange;
  name: string | null;
};

/** One purchase as the API takes it: per-share `price` in paise. */
export type StockLotInput = {
  id?: string;
  date: string;
  quantity: number;
  price: number;
  isGift?: boolean;
  isIPO?: boolean;
};

export type AddStockPurchasePayload = {
  symbol: string;
  exchange: StockExchange;
  name?: string | null;
  lots: StockLotInput[];
};

export type UpdateStockHoldingPayload = {
  name?: string | null;
  notes?: string | null;
  lots?: StockLotInput[];
};

export type StockImportRow = {
  symbol: string;
  exchange?: StockExchange;
  quantity: number;
  price: number;
  date?: string;
};

export type StockImportResult = {
  created: number;
  updated: number;
  rows: number;
};
