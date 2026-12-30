import type { AuthedRequest } from "@/services/finance/records";
import type { HistoryRange } from "@/types/PortfolioTypes";
import type { PriceStatus } from "@/types/PriceTypes";
import type {
  AddStockPurchasePayload,
  DividendInput,
  StockSaleInput,
  WatchlistItem,
  MarketIndex,
  StockHistoryPoint,
  StockHolding,
  StockImportResult,
  StockImportRow,
  StockPortfolio,
  StockExchange,
  StockTrend,
  SymbolMatch,
  UpdateStockHoldingPayload,
} from "@/types/StockTypes";

/**
 * Transport for `/stocks`. Like the other finance services it receives `authorisedRequest`
 * instead of importing React, so it stays trivially testable.
 */

/** Reads what is stored, with how old it is. No provider call. */
export const getStockPortfolio = (request: AuthedRequest) =>
  request<StockPortfolio>("/stocks");

/** Fetches fresh prices where the server's rules allow it, and returns the portfolio. */
export const refreshStockPrices = (request: AuthedRequest) =>
  request<StockPortfolio>("/stocks/refresh", { method: "POST" });

export const getMarketIndices = (request: AuthedRequest) =>
  request<{ items: MarketIndex[] }>("/stocks/indices");

/** Six months of closes per holding, from stored prices only. */
export const getStockTrends = (request: AuthedRequest) =>
  request<{ items: StockTrend[] }>("/stocks/trends");

export const getStockHistory = (
  request: AuthedRequest,
  id: string,
  range: HistoryRange,
) =>
  request<{ range: HistoryRange; points: StockHistoryPoint[] }>(
    `/stocks/${encodeURIComponent(id)}/history?range=${range}`,
  );

export const searchStockSymbols = (request: AuthedRequest, query: string) =>
  request<{ items: SymbolMatch[] }>(
    `/stocks/search?q=${encodeURIComponent(query.trim())}`,
  );

export const getStockHolding = (request: AuthedRequest, id: string) =>
  request<{ holding: StockHolding; prices: PriceStatus }>(
    `/stocks/${encodeURIComponent(id)}`,
  );

export const addStockPurchase = (
  request: AuthedRequest,
  payload: AddStockPurchasePayload,
) =>
  request<{ holding: StockHolding; created: boolean }>("/stocks", {
    method: "POST",
    body: payload,
  });

export const updateStockHolding = (
  request: AuthedRequest,
  id: string,
  payload: UpdateStockHoldingPayload,
) =>
  request<{ holding: StockHolding }>(`/stocks/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: payload,
  });

export const splitStockHolding = (
  request: AuthedRequest,
  id: string,
  ratio: { from: number; to: number; allExchanges?: boolean },
) =>
  request<{ holding: StockHolding; splitCount: number }>(
    `/stocks/${encodeURIComponent(id)}/split`,
    { method: "POST", body: ratio },
  );

export const deleteStockHolding = (request: AuthedRequest, id: string) =>
  request<void>(`/stocks/${encodeURIComponent(id)}`, { method: "DELETE" });

export const importStockHoldings = (
  request: AuthedRequest,
  holdings: StockImportRow[],
  mode: "replace" | "append" = "replace",
) =>
  request<StockImportResult>("/stocks/import", {
    method: "POST",
    body: { holdings, mode },
  });

const holdingPath = (id: string) => `/stocks/${encodeURIComponent(id)}`;

export const addStockSale = (
  request: AuthedRequest,
  id: string,
  sale: StockSaleInput,
) =>
  request<{ holding: StockHolding }>(`${holdingPath(id)}/sales`, {
    method: "POST",
    body: sale,
  });

export const deleteStockSale = (
  request: AuthedRequest,
  id: string,
  saleId: string,
) =>
  request<{ holding: StockHolding }>(
    `${holdingPath(id)}/sales/${encodeURIComponent(saleId)}`,
    { method: "DELETE" },
  );

export const addStockDividend = (
  request: AuthedRequest,
  id: string,
  dividend: DividendInput,
) =>
  request<{ holding: StockHolding }>(`${holdingPath(id)}/dividends`, {
    method: "POST",
    body: dividend,
  });

export const deleteStockDividend = (
  request: AuthedRequest,
  id: string,
  dividendId: string,
) =>
  request<{ holding: StockHolding }>(
    `${holdingPath(id)}/dividends/${encodeURIComponent(dividendId)}`,
    { method: "DELETE" },
  );

export const getWatchlist = (request: AuthedRequest) =>
  request<{ items: WatchlistItem[] }>("/stocks/watchlist");

export const addToWatchlist = (
  request: AuthedRequest,
  item: { symbol: string; exchange: StockExchange; name?: string | null },
) =>
  request<{ items: WatchlistItem[]; added: boolean }>("/stocks/watchlist", {
    method: "POST",
    body: item,
  });

export const removeFromWatchlist = (request: AuthedRequest, itemId: string) =>
  request<void>(`/stocks/watchlist/${encodeURIComponent(itemId)}`, {
    method: "DELETE",
  });
