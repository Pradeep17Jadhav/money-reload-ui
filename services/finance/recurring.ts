import type { AuthedRequest } from "@/services/finance/records";
import type {
  RecurringItem,
  RecurringPayment,
  CreateRecurringItemPayload,
  UpdateRecurringItemPayload,
  CreateRecurringPaymentPayload,
  RecurringDuesResponse,
} from "@/types/FinanceTypes";
import { compactPayload } from "@/services/finance/records";

export const listRecurringItems = (request: AuthedRequest) =>
  request<{ items: RecurringItem[]; meta: unknown }>("/recurring-items");

export const getRecurringItem = (request: AuthedRequest, id: string) =>
  request<RecurringItem>(`/recurring-items/${id}`);

export const createRecurringItem = (request: AuthedRequest, payload: CreateRecurringItemPayload) =>
  request<RecurringItem>("/recurring-items", {
    method: "POST",
    body: compactPayload(payload as Record<string, unknown>),
  });

export const updateRecurringItem = (request: AuthedRequest, id: string, payload: UpdateRecurringItemPayload) =>
  request<RecurringItem>(`/recurring-items/${id}`, {
    method: "PATCH",
    body: compactPayload(payload as Record<string, unknown>),
  });

export const removeRecurringItem = (request: AuthedRequest, id: string) =>
  request<void>(`/recurring-items/${id}`, { method: "DELETE" });

export const listRecurringDues = (
  request: AuthedRequest,
  params: { month: string; status?: "upcoming" | "overdue" | "paid" }
) => {
  const search = new URLSearchParams({ month: params.month });
  if (params.status) search.set("status", params.status);
  return request<RecurringDuesResponse>(`/recurring-dues?${search.toString()}`);
};

export const createRecurringPayment = (
  request: AuthedRequest,
  itemId: string,
  payload: CreateRecurringPaymentPayload
) =>
  request<RecurringPayment>(`/recurring-items/${itemId}/payments`, {
    method: "POST",
    body: compactPayload(payload as Record<string, unknown>),
  });

export const removeRecurringPayment = (request: AuthedRequest, itemId: string, paymentId: string) =>
  request<void>(`/recurring-items/${itemId}/payments/${paymentId}`, { method: "DELETE" });

export const listTags = (request: AuthedRequest, search?: string) => {
  const qs = search ? `?search=${encodeURIComponent(search)}` : "";
  return request<{ items: unknown[] }>("/tags" + qs);
};
