import type { AuthedRequest } from "@/services/finance/records";
import type {
  FundHolding,
  FundImportResult,
  FundImportRow,
  FundPortfolio,
  FundPurchaseInput,
  FundTaxClass,
  RedemptionInput,
  SchemeMatch,
  SchemeNav,
  SipInput,
  SchemeSeries,
} from "@/types/MutualFundTypes";
import type { DividendInput } from "@/types/StockTypes";
import type { PriceStatus } from "@/types/PriceTypes";

/** Transport for `/mutual-funds`; receives `authorisedRequest` like the other services. */

const path = (id: string) => `/mutual-funds/${encodeURIComponent(id)}`;
type HoldingReply = { holding: FundHolding };

/** Reads what is stored, with how old it is. No provider call. */
export const getFundPortfolio = (request: AuthedRequest) =>
  request<FundPortfolio>("/mutual-funds");

/** Fetches fresh NAVs where the server's rules allow it, and returns the portfolio. */
export const refreshFundPrices = (request: AuthedRequest) =>
  request<FundPortfolio>("/mutual-funds/refresh", { method: "POST" });

export const searchSchemes = (request: AuthedRequest, query: string) =>
  request<{ items: SchemeMatch[] }>(
    `/mutual-funds/search?q=${encodeURIComponent(query)}`,
  );

export const getSchemeNav = (
  request: AuthedRequest,
  schemeCode: string,
  date?: string,
) =>
  request<SchemeNav>(
    `/mutual-funds/schemes/${encodeURIComponent(schemeCode)}/nav${
      date ? `?date=${encodeURIComponent(date)}` : ""
    }`,
  );

/** A scheme's whole stored NAV history for the chart. The server may ask the provider for missing days. */
export const getSchemeSeries = (request: AuthedRequest, schemeCode: string) =>
  request<SchemeSeries>(
    `/mutual-funds/schemes/${encodeURIComponent(schemeCode)}/series`,
  );

export const getFundHolding = (request: AuthedRequest, id: string) =>
  request<HoldingReply & { prices: PriceStatus }>(path(id));

export const addFundPurchase = (
  request: AuthedRequest,
  payload: {
    schemeCode: string;
    purchases?: FundPurchaseInput[];
    sip?: SipInput;
  },
) =>
  request<HoldingReply & { created: boolean }>("/mutual-funds", {
    method: "POST",
    body: payload,
  });

export const updateFundHolding = (
  request: AuthedRequest,
  id: string,
  patch: {
    name?: string;
    notes?: string | null;
    taxClass?: FundTaxClass | null;
    purchases?: FundPurchaseInput[];
  },
) => request<HoldingReply>(path(id), { method: "PATCH", body: patch });

export const deleteFundHolding = (request: AuthedRequest, id: string) =>
  request<void>(path(id), { method: "DELETE" });

export const addSip = (request: AuthedRequest, id: string, sip: SipInput) =>
  request<HoldingReply & { instalments: number }>(`${path(id)}/sip`, {
    method: "POST",
    body: sip,
  });

export const addRedemption = (
  request: AuthedRequest,
  id: string,
  redemption: RedemptionInput,
) =>
  request<HoldingReply>(`${path(id)}/redemptions`, {
    method: "POST",
    body: redemption,
  });

export const deleteRedemption = (
  request: AuthedRequest,
  id: string,
  entryId: string,
) =>
  request<HoldingReply>(
    `${path(id)}/redemptions/${encodeURIComponent(entryId)}`,
    { method: "DELETE" },
  );

export const addFundDividend = (
  request: AuthedRequest,
  id: string,
  dividend: DividendInput,
) =>
  request<HoldingReply>(`${path(id)}/dividends`, {
    method: "POST",
    body: dividend,
  });

export const deleteFundDividend = (
  request: AuthedRequest,
  id: string,
  entryId: string,
) =>
  request<HoldingReply>(
    `${path(id)}/dividends/${encodeURIComponent(entryId)}`,
    {
      method: "DELETE",
    },
  );

export const importFundHoldings = (
  request: AuthedRequest,
  rows: FundImportRow[],
  mode: "replace" | "append",
) =>
  request<FundImportResult>("/mutual-funds/import", {
    method: "POST",
    body: { rows, mode },
  });
