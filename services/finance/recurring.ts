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

/** The API names the record in its answer: `{ recurringItem }`. The screens want the record. */
type RecurringItemAnswer = { recurringItem: RecurringItem };

export const getRecurringItem = async (request: AuthedRequest, id: string) =>
  (await request<RecurringItemAnswer>(`/recurring-items/${id}`)).recurringItem;

export const createRecurringItem = async (request: AuthedRequest, payload: CreateRecurringItemPayload) =>
  (
    await request<RecurringItemAnswer>("/recurring-items", {
      method: "POST",
      body: compactPayload(payload as Record<string, unknown>),
    })
  ).recurringItem;

export const updateRecurringItem = async (request: AuthedRequest, id: string, payload: UpdateRecurringItemPayload) =>
  (
    await request<RecurringItemAnswer>(`/recurring-items/${id}`, {
      method: "PATCH",
      body: compactPayload(payload as Record<string, unknown>),
    })
  ).recurringItem;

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

export const createRecurringPayment = async (
  request: AuthedRequest,
  itemId: string,
  payload: CreateRecurringPaymentPayload
) =>
  (
    await request<{ recurringPayment: RecurringPayment }>(`/recurring-items/${itemId}/payments`, {
      method: "POST",
      body: compactPayload(payload as Record<string, unknown>),
    })
  ).recurringPayment;

export const removeRecurringPayment = (request: AuthedRequest, itemId: string, paymentId: string) =>
  request<void>(`/recurring-items/${itemId}/payments/${paymentId}`, { method: "DELETE" });

export const listTags = (request: AuthedRequest, search?: string) => {
  const qs = search ? `?search=${encodeURIComponent(search)}` : "";
  return request<{ items: unknown[] }>("/tags" + qs);
};
