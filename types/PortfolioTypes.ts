import type { PriceStatus } from "@/types/PriceTypes";
/** Wire shapes for `/portfolio`: views across stocks and mutual funds. Money is paise. */

export type TermTotals = { gain: number; proceeds: number; cost: number };

export type EquityTax = {
  shortTermRatePercent: number;
  longTermRatePercent: number;
  exemption: number;
  setOff: number;
  taxableShortTerm: number;
  taxableLongTerm: number;
  exemptionLeft: number;
  estimatedTax: number;
};

export type RealisedGain = {
  kind: "stock" | "fund";
  holdingId: string;
  code: string;
  name: string | null;
  assetClass: "equity" | "other";
  buyDate: string;
  sellDate: string;
  quantity: number;
  cost: number;
  proceeds: number;
  gain: number;
  longTerm: boolean;
};

export type CapitalGainsYear = {
  fy: number;
  label: string;
  equity: { shortTerm: TermTotals; longTerm: TermTotals; tax: EquityTax };
  other: { shortTerm: TermTotals; longTerm: TermTotals };
  entries: RealisedGain[];
};

export type TermGain = { invested: number; currentValue: number; gain: number };

export type CapitalGainsReport = {
  years: CapitalGainsYear[];
  currentYear: { fy: number; label: string; exemptionLeft: number };
  unrealised: {
    equity: { shortTerm: TermGain; longTerm: TermGain };
    other: { shortTerm: TermGain; longTerm: TermGain };
    unpricedHoldings: number;
  };
};

export type AllocationSlice = {
  key: string;
  label: string;
  invested: number;
  currentValue: number;
  weightPercent: number;
};

export type PortfolioOverview = {
  /** How old the stored prices are, and whether each group can be refreshed now. */
  prices: { stocks: PriceStatus; funds: PriceStatus };
  invested: number;
  currentValue: number;
  pnl: number;
  pnlPercent: number | null;
  unpricedHoldings: number;
  xirrPercent: number | null;
  byAsset: AllocationSlice[];
  byHolding: (AllocationSlice & {
    kind: "stock" | "fund";
    holdingId: string;
  })[];
};

export type HistoryRange = "6mo" | "1y" | "3y" | "5y";

export type HistoryPoint = {
  date: string;
  value: number;
  invested: number;
  benchmark: number | null;
};

export type PortfolioHistory = {
  range: HistoryRange;
  points: HistoryPoint[];
  missing: string[];
  benchmark: string;
};
