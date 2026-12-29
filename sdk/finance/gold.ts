/**
 * Gold arithmetic for the forms: what a bill comes to and what the metal in it is worth. The
 * server keeps the same rules (`services/gold/goldMath` there) for everything saved.
 *
 * Money is in one unit throughout, paise in this app. Fineness is the gold in a thousand parts,
 * so 22 karat is 916.
 */

export type GoldPurchase = {
  /** All pieces together. */
  grams: number;
  /** Price of a gram of this purity. */
  ratePerGram: number;
  makingChargePercent: number;
  /** GST on the gold. */
  gstPercent: number;
  /** GST on the making charge. */
  makingGstPercent: number;
  otherCharges?: number;
};

export type GoldPrice = {
  metal: number;
  making: number;
  gst: number;
  other: number;
  total: number;
};

/** The metal, the making charge as a share of it, and GST on each. */
export const goldPrice = ({
  grams,
  ratePerGram,
  makingChargePercent,
  gstPercent,
  makingGstPercent,
  otherCharges = 0,
}: GoldPurchase): GoldPrice => {
  const metal = grams * ratePerGram;
  const making = Math.round((metal * makingChargePercent) / 100);
  const gst = Math.round((metal * gstPercent) / 100 + (making * makingGstPercent) / 100);
  return {
    metal: Math.round(metal),
    making,
    gst,
    other: otherCharges,
    total: Math.round(metal) + making + gst + otherCharges,
  };
};

/** A gram of this purity, from the price of a gram of pure gold. */
export const rateOfFineness = (pureRate: number, fineness: number): number =>
  Math.round((pureRate * fineness) / 1000);

/** The pure gold in a weight, at the pure rate. No making charge or GST comes back on a sale. */
export const goldWorth = (grams: number, fineness: number, pureRate: number): number =>
  Math.round(((grams * fineness) / 1000) * pureRate);
