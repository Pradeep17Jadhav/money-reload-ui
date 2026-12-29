import type { GoldKind, GoldMarking } from "@/types/contracts/enums.generated";
import type { PriceStatus } from "@/types/PriceTypes";

/** Money is integer paise throughout; weights are grams. */

/** A price in its parts, as a jeweller's bill lists them. */
export type GoldBill = {
  metal: number;
  making: number;
  gst: number;
  other: number;
  total: number;
};

export type GoldFigures = {
  grams: number;
  fineGrams: number;
  cost: number;
  /** `null` when only the total paid is known. */
  bill: GoldBill | null;
  /** The metal at today's rate; `null` while there is no rate. */
  worth: number | null;
  gain: number | null;
  gainPercent: number | null;
  /** The same item bought new today. */
  replacement: GoldBill | null;
};

/** What the form sends. An edit sends all of it again. */
export type GoldPayload = {
  kind: GoldKind;
  name: string;
  /** Weight of one piece. */
  grams: number;
  pieces: number;
  /** Gold in a thousand parts. */
  fineness: number;
  marking: GoldMarking | null;
  purchaseDate: string;
  /** Per gram of this purity, before making charges and GST. */
  ratePaid: number | null;
  makingChargePercent: number;
  gstPercent: number;
  makingGstPercent: number;
  otherCharges: number;
  /** The total on the bill, which wins over the worked-out one. */
  amountPaid: number | null;
  notes: string | null;
};

export type GoldHolding = Omit<GoldPayload, "grams"> & {
  id: string;
  gramsEach: number;
  figures: GoldFigures;
};

export type GoldTotals = {
  items: number;
  grams: number;
  fineGrams: number;
  cost: number;
  worth: number | null;
  gain: number | null;
  gainPercent: number | null;
  charges: number;
};

export type GoldRate = {
  /** A gram of pure gold before GST, which every value uses. */
  perGram: number | null;
  ownRate: number | null;
  ownDutyPercent: number | null;
  dutyPercent: number;
  usualDutyPercent: number;
  market: {
    usdPerOunce: number;
    rupeesPerUsd: number;
    beforeDuty: number;
    perGram: number;
    previousPerGram: number | null;
  } | null;
};

export type GoldPortfolio = {
  prices: PriceStatus;
  rate: GoldRate;
  summary: GoldTotals;
  kinds: (GoldTotals & { kind: GoldKind })[];
  items: GoldHolding[];
};

export type GoldSettingPayload = {
  ownRate?: number | null;
  ownDutyPercent?: number | null;
};
