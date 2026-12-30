import type { NetWorthKind } from "@/types/contracts/enums.generated";

/** Money is integer paise throughout. */

/** Something owned or owed that no other page keeps. */
export type NetWorthItem = {
  id: string;
  kind: NetWorthKind;
  isDebt: boolean;
  name: string;
  /** Always positive. `isDebt` says which side it is on. */
  value: number;
  /** `YYYY-MM-DD`: when it was last said to be worth this. */
  asOf: string;
  notes: string | null;
};

export type NetWorthPoint = {
  /** `YYYY-MM`. */
  month: string;
  assets: number;
  debts: number;
  net: number;
};

export type NetWorthRecord = {
  items: NetWorthItem[];
  /** One point a month, the oldest first. */
  history: NetWorthPoint[];
};

export type NetWorthItemPayload = {
  kind: NetWorthKind;
  name: string;
  value: number;
  asOf: string;
  notes: string | null;
};
