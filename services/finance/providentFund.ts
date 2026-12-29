import type { AuthedRequest } from "@/services/finance/records";
import type { PfAccount, PfBalancePayload } from "@/types/ProvidentFundTypes";

/** Transport for `/provident-fund`. A saved balance answers with the whole account. */

const balancePath = (id: string) => `/provident-fund/balances/${encodeURIComponent(id)}`;

export const getPfAccount = (request: AuthedRequest) => request<PfAccount>("/provident-fund");

/** Adds a passbook balance, or replaces the one with `id`. */
export const savePfBalance = (request: AuthedRequest, body: PfBalancePayload, id?: string) =>
  request<PfAccount>(id ? balancePath(id) : "/provident-fund/balances", {
    method: id ? "PATCH" : "POST",
    body,
  });

export const deletePfBalance = (request: AuthedRequest, id: string) =>
  request<void>(balancePath(id), { method: "DELETE" });
