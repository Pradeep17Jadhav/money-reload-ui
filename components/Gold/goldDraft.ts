import { GOLD_DEFAULTS, purityOptions } from "@/constants/gold";
import { isDateOnly, todayAsDateOnly } from "@/helpers/dates";
import { paiseToRupees, validateMoneyInput } from "@/helpers/money";
import { goldPrice } from "@/sdk/finance/gold";
import type { GoldPrice } from "@/sdk/finance/gold";
import { GoldKind, GoldMarking } from "@/types/contracts/enums.generated";
import type { GoldHolding, GoldPayload } from "@/types/GoldTypes";

/** The purity the list has no row for. */
export const OTHER_PURITY = "other";

/** The form as it is typed: text until it is sent. */
export type GoldDraft = {
  kind: GoldKind;
  name: string;
  grams: string;
  pieces: string;
  /** A row of the purity list, or `OTHER_PURITY`. */
  purity: string;
  otherFineness: string;
  marking: GoldMarking;
  purchaseDate: string;
  /** How the cost is known. */
  costBy: "rate" | "total";
  ratePaid: string;
  amountPaid: string;
  makingChargePercent: string;
  gstPercent: string;
  makingGstPercent: string;
  otherCharges: string;
  notes: string;
};

export type GoldErrors = Partial<Record<keyof GoldDraft, string>>;

const chargesOf = (kind: GoldKind) => {
  const { makingChargePercent, gstPercent, makingGstPercent } = GOLD_DEFAULTS[kind];
  return {
    makingChargePercent: String(makingChargePercent),
    gstPercent: String(gstPercent),
    makingGstPercent: String(makingGstPercent),
  };
};

export const emptyGoldDraft = (kind: GoldKind = GoldKind.ORNAMENT): GoldDraft => ({
  kind,
  name: "",
  grams: "",
  pieces: "1",
  purity: String(GOLD_DEFAULTS[kind].fineness),
  otherFineness: "",
  marking: GoldMarking.HALLMARK,
  purchaseDate: todayAsDateOnly(),
  costBy: "rate",
  ratePaid: "",
  amountPaid: "",
  ...chargesOf(kind),
  otherCharges: "",
  notes: "",
});

/** Another kind of gold brings its usual purity and charges with it. */
export const withKind = (draft: GoldDraft, kind: GoldKind): GoldDraft => ({
  ...draft,
  kind,
  marking: GoldMarking.HALLMARK,
  purity: String(GOLD_DEFAULTS[kind].fineness),
  ...chargesOf(kind),
});

const markingOf = ({ kind, marking }: GoldDraft) =>
  kind === GoldKind.ORNAMENT ? marking : null;

/** Another marking has its own list of purities, so the pick moves to one that is in it. */
export const withMarking = (draft: GoldDraft, marking: GoldMarking): GoldDraft => {
  const options = purityOptions(marking);
  return {
    ...draft,
    marking,
    purity: options.some(({ value }) => value === draft.purity)
      ? draft.purity
      : (options.find(({ value }) => value === "916")?.value ?? options[0].value),
  };
};

const typed = (paise: number | null) => (paise ? String(paiseToRupees(paise)) : "");

export const draftOfHolding = (holding: GoldHolding): GoldDraft => {
  const purity = String(holding.fineness);
  const isListed = purityOptions(holding.marking).some(({ value }) => value === purity);
  return {
    kind: holding.kind,
    name: holding.name,
    grams: String(holding.gramsEach),
    pieces: String(holding.pieces),
    purity: isListed ? purity : OTHER_PURITY,
    otherFineness: isListed ? "" : purity,
    marking: holding.marking ?? GoldMarking.HALLMARK,
    purchaseDate: holding.purchaseDate,
    costBy: holding.amountPaid === null ? "rate" : "total",
    ratePaid: typed(holding.ratePaid),
    amountPaid: holding.amountPaid === null ? "" : String(paiseToRupees(holding.amountPaid)),
    makingChargePercent: String(holding.makingChargePercent),
    gstPercent: String(holding.gstPercent),
    makingGstPercent: String(holding.makingGstPercent),
    otherCharges: typed(holding.otherCharges),
    notes: holding.notes ?? "",
  };
};

const numberIn = (text: string, decimals: number): number | null =>
  new RegExp(decimals === 0 ? "^\\d+$" : `^\\d+(\\.\\d{1,${decimals}})?$`).test(text.trim())
    ? Number(text)
    : null;

/** The fineness as far as it is filled in. */
export const finenessOf = ({ purity, otherFineness }: GoldDraft): number | null =>
  numberIn(purity === OTHER_PURITY ? otherFineness : purity, 1);

/** Checks the form and turns it into what the API takes. */
export const parseGold = (
  draft: GoldDraft,
): { payload: GoldPayload } | { errors: GoldErrors } => {
  const errors: GoldErrors = {};
  const number = (
    name: keyof GoldDraft,
    decimals: number,
    isValid: (value: number) => boolean,
    message: string,
  ): number => {
    const value = numberIn(draft[name], decimals);
    if (value === null || !isValid(value)) errors[name] = message;
    return value ?? 0;
  };
  const percent = (name: keyof GoldDraft) =>
    number(name, 2, (value) => value <= 100, "Enter a percentage from 0 to 100.");
  const money = (name: "ratePaid" | "amountPaid" | "otherCharges", allowZero: boolean) => {
    const { paise, error } = validateMoneyInput(draft[name], { allowZero });
    if (error) errors[name] = error;
    return paise ?? 0;
  };

  if (!draft.name.trim()) errors.name = "Enter a name, such as Wedding chain.";
  if (!isDateOnly(draft.purchaseDate) || draft.purchaseDate > todayAsDateOnly()) {
    errors.purchaseDate = "Pick the day you bought it, up to today.";
  }
  const grams = number(
    "grams",
    4,
    (value) => value > 0 && value <= 100_000,
    "Enter the weight in grams, with up to 4 decimals.",
  );
  const pieces = number(
    "pieces",
    0,
    (value) => Number.isInteger(value) && value >= 1 && value <= 10_000,
    "Enter a whole number.",
  );
  const fineness = finenessOf(draft);
  if (fineness === null || fineness < 1 || fineness > 999.9) {
    errors[draft.purity === OTHER_PURITY ? "otherFineness" : "purity"] =
      "Enter the gold in 1000 parts, up to 999.9.";
  }

  const payload: GoldPayload = {
    kind: draft.kind,
    name: draft.name.trim(),
    grams,
    pieces,
    fineness: fineness ?? 0,
    marking: markingOf(draft),
    purchaseDate: draft.purchaseDate,
    // Gold that was a gift cost nothing, which only a total can say.
    ratePaid: draft.costBy === "rate" ? money("ratePaid", false) : null,
    amountPaid: draft.costBy === "total" ? money("amountPaid", true) : null,
    makingChargePercent: percent("makingChargePercent"),
    gstPercent: percent("gstPercent"),
    makingGstPercent: percent("makingGstPercent"),
    otherCharges: draft.otherCharges.trim() ? money("otherCharges", true) : 0,
    notes: draft.notes.trim() || null,
  };

  return Object.keys(errors).length > 0 ? { errors } : { payload };
};

/** The bill as far as it can be worked out, for the preview. */
export const billOfDraft = (draft: GoldDraft): GoldPrice | null => {
  const rate = validateMoneyInput(draft.ratePaid).paise;
  const grams = numberIn(draft.grams, 4);
  const pieces = numberIn(draft.pieces, 0);
  if (draft.costBy !== "rate" || rate === undefined || !grams || !pieces) return null;

  return goldPrice({
    grams: grams * pieces,
    ratePerGram: rate,
    makingChargePercent: numberIn(draft.makingChargePercent, 2) ?? 0,
    gstPercent: numberIn(draft.gstPercent, 2) ?? 0,
    makingGstPercent: numberIn(draft.makingGstPercent, 2) ?? 0,
    otherCharges: validateMoneyInput(draft.otherCharges, { allowZero: true }).paise ?? 0,
  });
};

/** The weight of all pieces as far as it is filled in. */
export const gramsOfDraft = ({ grams, pieces }: GoldDraft): number =>
  (numberIn(grams, 4) ?? 0) * (numberIn(pieces, 0) ?? 0);
