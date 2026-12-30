import type { AuthedRequest } from "@/services/finance/records";
import type { NetWorthItemPayload, NetWorthPoint, NetWorthRecord } from "@/types/NetWorthTypes";

/** Transport for `/net-worth`. Every write but a delete answers with the whole record. */

const itemPath = (id: string) => `/net-worth/items/${encodeURIComponent(id)}`;

export const getNetWorth = (request: AuthedRequest) => request<NetWorthRecord>("/net-worth");

/** Adds an item, or replaces the one with `id`. */
export const saveNetWorthItem = (
  request: AuthedRequest,
  body: NetWorthItemPayload,
  id?: string,
) =>
  request<NetWorthRecord>(id ? itemPath(id) : "/net-worth/items", {
    method: id ? "PATCH" : "POST",
    body,
  });

export const deleteNetWorthItem = (request: AuthedRequest, id: string) =>
  request<void>(itemPath(id), { method: "DELETE" });

/** Keeps the current month's figures. The server refuses any other month. */
export const saveNetWorthPoint = (request: AuthedRequest, body: Omit<NetWorthPoint, "net">) =>
  request<NetWorthRecord>("/net-worth/snapshots", { method: "POST", body });
