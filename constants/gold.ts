import { GoldKind, GoldMarking } from "@/types/contracts/enums.generated";

export const GOLD_KIND_LABELS: Record<GoldKind, string> = {
  [GoldKind.ORNAMENT]: "Ornament",
  [GoldKind.COIN]: "Coin",
  [GoldKind.BAR]: "Bar",
  [GoldKind.DIGITAL]: "Digital gold",
  [GoldKind.SOVEREIGN_BOND]: "Gold bond (SGB)",
};

export const GOLD_MARKING_OPTIONS = [
  { value: GoldMarking.HALLMARK, label: "BIS hallmark" },
  { value: GoldMarking.KDM, label: "KDM" },
  { value: GoldMarking.UNMARKED, label: "Not marked" },
];

/** The purities gold is sold in, as the number stamped on it. */
const PURITIES = [
  { fineness: 999.9, label: "24K, 999.9" },
  { fineness: 999, label: "24K, 999" },
  { fineness: 995, label: "24K, 995" },
  { fineness: 958, label: "23K, 958" },
  { fineness: 916, label: "22K, 916" },
  { fineness: 875, label: "21K, 875" },
  { fineness: 833, label: "20K, 833" },
  { fineness: 750, label: "18K, 750" },
  { fineness: 585, label: "14K, 585" },
  { fineness: 375, label: "9K, 375" },
];

/** KDM names a solder, and the pieces made with it were sold as 92% gold. */
const KDM_PURITIES = [
  { fineness: 920, label: "KDM, 92%" },
  { fineness: 916, label: "22K, 91.6%" },
  { fineness: 875, label: "21K, 87.5%" },
  { fineness: 750, label: "18K, 75%" },
];

export const purityOptions = (marking: GoldMarking | null) =>
  (marking === GoldMarking.KDM ? KDM_PURITIES : PURITIES).map(({ fineness, label }) => ({
    value: String(fineness),
    label,
  }));

/** "22K" for a known purity, or its parts in a thousand. */
export const purityLabel = (fineness: number): string =>
  PURITIES.find((purity) => purity.fineness === fineness)?.label ??
  `${fineness / 10}% pure`;

/** The purities a rate is quoted for. */
export const RATE_PURITIES = [
  { label: "24K", fineness: 1000 },
  { label: "22K", fineness: 916 },
  { label: "18K", fineness: 750 },
];

type GoldDefaults = {
  fineness: number;
  makingChargePercent: number;
  gstPercent: number;
  makingGstPercent: number;
};

/** What each kind usually comes with. The server fills in the same when a charge is left out. */
export const GOLD_DEFAULTS: Record<GoldKind, GoldDefaults> = {
  [GoldKind.ORNAMENT]: {
    fineness: 916,
    makingChargePercent: 8,
    gstPercent: 3,
    makingGstPercent: 5,
  },
  [GoldKind.COIN]: { fineness: 999, makingChargePercent: 0, gstPercent: 3, makingGstPercent: 5 },
  [GoldKind.BAR]: { fineness: 999, makingChargePercent: 0, gstPercent: 3, makingGstPercent: 5 },
  [GoldKind.DIGITAL]: {
    fineness: 999,
    makingChargePercent: 0,
    gstPercent: 3,
    makingGstPercent: 5,
  },
  [GoldKind.SOVEREIGN_BOND]: {
    fineness: 999,
    makingChargePercent: 0,
    gstPercent: 0,
    makingGstPercent: 0,
  },
};
