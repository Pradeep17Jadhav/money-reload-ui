import type { HistoryRange } from "@/types/PortfolioTypes";

/** Wire shapes for the charts of `/investments` and `/gold`. Money is integer paise. */

/** What something was worth on a day, and what had been put into it by then. */
export type WorthOnDay = { value: number; invested: number };

/** The kinds the server keeps the past of. Deposits and plans are worked out here. */
export type ServerKind = "stocks" | "funds" | "gold" | "providentFund";

export type InvestmentHistory = {
  range: HistoryRange;
  /** Oldest first, ending with today. */
  points: ({ date: string } & Record<ServerKind, WorthOnDay>)[];
  /** What has no past price, by kind. It counts at its cost on every day but today. */
  missing: { stocks: string[]; funds: string[]; gold: string[] };
};

export type GoldRateHistory = {
  range: HistoryRange;
  /** A gram of pure gold before GST. Empty until a refresh has fetched past prices. */
  points: { date: string; perGram: number }[];
};
