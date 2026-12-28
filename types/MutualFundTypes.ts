import type { PortfolioSummary } from "@/types/StockTypes";

/**
 * Wire shapes for `/mutual-funds`. Money is integer paise, units are decimals (three places),
 * NAVs are rupees per unit as published. Everything under `figures` is computed by the server.
 */

export type FundTaxClass = "equity" | "other";

export type FundPurchase = {
  id: string;
  date: string;
  units: number;
  amount: number;
  nav: number;
  isSip: boolean;
  /** Units of this purchase not yet redeemed (first in, first out). */
  openUnits: number;
  openCost: number;
  currentValue: number | null;
  pnl: number | null;
};

export type FundRedemption = {
  id: string;
  date: string;
  units: number;
  amount: number;
  nav: number;
  cost: number | null;
  realisedPnl: number | null;
  longTermUnits: number;
};

export type FundDividend = { id: string; date: string; amount: number };

export type FundNav = {
  nav: number;
  navDate: string;
  previousNav: number | null;
  fetchedAt: string;
};

export type FundFigures = {
  units: number;
  redeemedUnits: number;
  invested: number;
  averageNav: number | null;
  nav: number | null;
  currentValue: number | null;
  pnl: number | null;
  pnlPercent: number | null;
  navChange: number | null;
  dayChangePercent: number | null;
  totalDayChange: number | null;
  daysHeld: number;
  realisedPnl: number;
  dividends: number;
  totalReturn: number | null;
  xirrPercent: number | null;
  cagrPercent: number | null;
};

export type FundHolding = {
  id: string;
  schemeCode: string;
  name: string;
  category: string | null;
  amc: string | null;
  taxClass: FundTaxClass;
  taxClassOverride: FundTaxClass | null;
  notes: string | null;
  purchases: FundPurchase[];
  redemptions: FundRedemption[];
  dividends: FundDividend[];
  nav: FundNav | null;
  figures: FundFigures;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type FundCategorySlice = {
  category: string;
  invested: number;
  currentValue: number;
  weightPercent: number;
};

export type FundPortfolioSummary = Omit<PortfolioSummary, "quotesAsOf"> & {
  navAsOf: string | null;
  byCategory: FundCategorySlice[];
};

export type FundPortfolio = {
  items: FundHolding[];
  summary: FundPortfolioSummary;
};

export type SchemeMatch = {
  schemeCode: string;
  name: string;
  category: string | null;
  amc: string | null;
  nav: number | null;
  navDate: string | null;
};

export type SchemeNav = {
  schemeCode: string;
  name: string;
  category: string | null;
  amc: string | null;
  taxClass: FundTaxClass;
  nav: number | null;
  navDate: string | null;
};

export type FundPurchaseInput = {
  id?: string;
  date: string;
  /** Paise. */
  amount: number;
  units?: number;
  nav?: number;
  isSip?: boolean;
};

export type SipInput = {
  amount: number;
  startDate: string;
  endDate?: string;
  dayOfMonth?: number;
};

export type RedemptionInput = { date: string; units: number; amount?: number };

export type FundImportRow = {
  schemeCode?: string;
  isin?: string;
  units: number;
  amount: number;
  date?: string;
};

export type FundImportResult = {
  created: number;
  updated: number;
  rows: number;
  unresolved: number[];
};

/** One day's NAV as the server stores it. `date` is `YYYY-MM-DD`, oldest first in the series. */
export interface SchemeSeriesPoint {
  date: string;
  nav: number;
}

/** A scheme's whole stored NAV history, and when the provider was last asked for it. */
export interface SchemeSeries {
  schemeCode: string;
  name: string | null;
  category: string | null;
  fetchedAt: string | null;
  points: SchemeSeriesPoint[];
}
