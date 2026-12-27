import type { AuthedRequest } from "@/services/finance/records";
import type { Transaction, TransactionsSummary } from "@/types/FinanceTypes";

export const listTransactions = (
  request: AuthedRequest,
  params: { from?: string; to?: string; type?: "expense" | "income"; search?: string; page?: number; limit?: number } = {}
) => {
  const search = new URLSearchParams();
  if (params.from) search.set("from", params.from);
  if (params.to) search.set("to", params.to);
  if (params.type) search.set("type", params.type);
  if (params.search) search.set("search", params.search);
  if (params.page) search.set("page", String(params.page));
  if (params.limit) search.set("limit", String(params.limit));
  const qs = search.toString();
  return request<{ items: Transaction[]; meta: unknown }>(`/transactions${qs ? `?${qs}` : ""}`);
};

export const getTransactionsSummary = (request: AuthedRequest, params: { from?: string; to?: string; type?: "expense" | "income" } = {}) => {
  const search = new URLSearchParams();
  if (params.type) search.set("type", params.type);
  if (params.from) search.set("from", params.from);
  if (params.to) search.set("to", params.to);
  const qs = search.toString();
  return request<TransactionsSummary>(`/transactions/summary${qs ? `?${qs}` : ""}`);
};
