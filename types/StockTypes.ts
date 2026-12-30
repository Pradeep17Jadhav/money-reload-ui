import type { PriceStatus } from "@/types/PriceTypes";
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
  /** Shares of this purchase not yet sold (first in, first out). */
  openQuantity: number;
  /** Valuation of the unsold shares only. */
  figures: StockLotFigures;
};

export type StockSale = {
  id: string;
  date: string;
  quantity: number;
  /** Per-share price before charges, paise. */
  price: number;
  charges: number;
  /** Net proceeds, paise. */
  amount: number;
  /** FIFO cost of the shares sold. */
  cost: number | null;
  realisedPnl: number | null;
  /** Shares of this sale held over twelve months. */
  longTermQuantity: number;
};

export type StockDividend = {
  id: string;
  date: string;
  amount: number;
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
};

export type StockHoldingFigures = {
  /** Shares still held. */
  quantity: number;
  soldQuantity: number;
  /** Cost of the shares still held. */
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
  realisedPnl: number;
  dividends: number;
  /** Unrealised + realised + dividends. */
  totalReturn: number | null;
  xirrPercent: number | null;
};

export type StockHolding = {
  id: string;
  symbol: string;
  exchange: StockExchange;
  name: string | null;
  notes: string | null;
  lots: StockLot[];
  sales: StockSale[];
  dividends: StockDividend[];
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
  /** Holdings with shares still held. */
  holdingsCount: number;
  /** Holdings fully sold. */
  closedCount: number;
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
  realisedPnl: number;
  dividends: number;
  totalReturn: number;
  xirrPercent: number | null;
  quotesAsOf: string | null;
  /** How old the stored prices are, and whether a refresh is allowed now. */
  prices: PriceStatus;
};

export type StockPortfolio = {
  items: StockHolding[];
  summary: PortfolioSummary;
};

/** Closing prices (paise) of the last six months, oldest first. */
export type StockTrend = {
  id: string;
  closes: number[];
};

export type StockHistoryPoint = {
  /** `YYYY-MM-DD`. */
  date: string;
  /** Closing price in paise. */
  close: number;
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

export type StockSaleInput = {
  date: string;
  quantity: number;
  /** Paise per share. */
  price: number;
  /** Paise. */
  charges?: number;
};

export type DividendInput = {
  date: string;
  /** Total credited, paise. */
  amount: number;
};

export type WatchlistItem = {
  id: string;
  symbol: string;
  exchange: StockExchange;
  name: string | null;
  quote: {
    lastPrice: number;
    previousClose: number | null;
    change: number | null;
    changePercent: number | null;
    dayHigh: number | null;
    dayLow: number | null;
    yearHigh: number | null;
    yearLow: number | null;
    fetchedAt: string;
  } | null;
  createdAt: string;
};
