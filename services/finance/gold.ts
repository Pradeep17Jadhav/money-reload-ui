import type { AuthedRequest } from "@/services/finance/records";
import type { GoldRateHistory } from "@/types/HistoryTypes";
import type { HistoryRange } from "@/types/PortfolioTypes";
import type { GoldPayload, GoldPortfolio, GoldSettingPayload } from "@/types/GoldTypes";

/** Transport for `/gold`. Every write but a delete answers with the whole page. */

const goldPath = (id: string) => `/gold/${encodeURIComponent(id)}`;

/** Reads what is stored. No provider call. */
export const getGold = (request: AuthedRequest) => request<GoldPortfolio>("/gold");

/** The past rate, for the charts. No provider call. */
export const getGoldHistory = (request: AuthedRequest, range: HistoryRange) =>
  request<GoldRateHistory>(`/gold/history?range=${range}`);

/** Fetches today's gold price and dollar rate where the server's rules allow it. */
export const refreshGold = (request: AuthedRequest) =>
  request<GoldPortfolio>("/gold/refresh", { method: "POST" });

/** Adds gold, or replaces the item with `id`. */
export const saveGold = (request: AuthedRequest, body: GoldPayload, id?: string) =>
  request<GoldPortfolio>(id ? goldPath(id) : "/gold", {
    method: id ? "PATCH" : "POST",
    body,
  });

export const deleteGold = (request: AuthedRequest, id: string) =>
  request<void>(goldPath(id), { method: "DELETE" });

export const saveGoldSetting = (request: AuthedRequest, body: GoldSettingPayload) =>
  request<GoldPortfolio>("/gold/settings", { method: "PATCH", body });
