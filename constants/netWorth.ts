import { NET_WORTH_KINDS, NetWorthKind } from "@/types/contracts/enums.generated";

export const NET_WORTH_KIND_LABELS: Record<NetWorthKind, string> = {
  [NetWorthKind.BANK_BALANCE]: "Bank balance",
  [NetWorthKind.CASH]: "Cash",
  [NetWorthKind.PROPERTY]: "Property",
  [NetWorthKind.VEHICLE]: "Vehicle",
  [NetWorthKind.INSURANCE]: "Insurance value",
  [NetWorthKind.MONEY_LENT]: "Money lent",
  [NetWorthKind.OTHER_ASSET]: "Something else",
  [NetWorthKind.MONEY_BORROWED]: "Money borrowed",
  [NetWorthKind.TAX_DUE]: "Tax to pay",
  [NetWorthKind.OTHER_DEBT]: "Another debt",
};

/** The API decides which side a kind is on; the form needs the same split before it saves. */
const DEBTS: readonly NetWorthKind[] = [
  NetWorthKind.MONEY_BORROWED,
  NetWorthKind.TAX_DUE,
  NetWorthKind.OTHER_DEBT,
];

export const isDebtKind = (kind: NetWorthKind) => DEBTS.includes(kind);

export const netWorthKinds = (isDebt: boolean) =>
  NET_WORTH_KINDS.filter((kind) => isDebtKind(kind) === isDebt);
