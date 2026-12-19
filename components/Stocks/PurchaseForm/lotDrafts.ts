import { todayAsDateOnly } from "@/helpers/dates";
import { rupeesToPaise, MONEY_INPUT_ERRORS } from "@/helpers/money";
import type { StockLot, StockLotInput } from "@/types/StockTypes";

/** One purchase row as typed in the form: strings until submitted. */
export type LotDraft = {
  /** Server id of an existing purchase; absent for a new row. */
  id?: string;
  key: string;
  date: string;
  quantity: string;
  /** Per-share price in rupees. */
  price: string;
  isGift: boolean;
  isIPO: boolean;
};

export type LotDraftErrors = Partial<
  Record<"date" | "quantity" | "price", string>
>;

let counter = 0;
const nextKey = () => {
  counter += 1;
  return `lot-${counter}`;
};

export const emptyLotDraft = (): LotDraft => ({
  key: nextKey(),
  date: todayAsDateOnly(),
  quantity: "",
  price: "",
  isGift: false,
  isIPO: false,
});

/** An existing purchase back into an editable row (paise → rupees). */
export const lotToDraft = (lot: StockLot): LotDraft => ({
  id: lot.id,
  key: lot.id,
  date: lot.date,
  quantity: String(lot.quantity),
  price: (lot.price / 100).toFixed(2),
  isGift: lot.isGift,
  isIPO: lot.isIPO,
});

/**
 * Validate the rows and convert them to the API shape (integer shares, paise per share).
 * Returns per-row errors instead when anything is wrong. A gifted purchase may cost nothing.
 */
export const draftsToLots = (
  drafts: LotDraft[],
  today: string = todayAsDateOnly(),
): { lots: StockLotInput[] } | { errors: LotDraftErrors[] } => {
  let failed = false;
  const errors: LotDraftErrors[] = [];
  const lots: StockLotInput[] = [];

  for (const draft of drafts) {
    const rowErrors: LotDraftErrors = {};
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)) {
      rowErrors.date = "Pick the purchase date.";
    } else if (draft.date > today) {
      rowErrors.date = "A purchase cannot be in the future.";
    }

    const quantity = Number(draft.quantity.trim());
    if (!draft.quantity.trim() || !Number.isInteger(quantity) || quantity < 1) {
      rowErrors.quantity = "Enter a whole number of shares.";
    }

    const parsed = rupeesToPaise(draft.price);
    if (!parsed.ok) {
      rowErrors.price = MONEY_INPUT_ERRORS[parsed.reason];
    } else if (parsed.paise === 0 && !draft.isGift) {
      rowErrors.price =
        "Price must be greater than zero unless the shares were a gift.";
    }

    errors.push(rowErrors);
    if (Object.keys(rowErrors).length > 0) {
      failed = true;
      continue;
    }
    lots.push({
      ...(draft.id ? { id: draft.id } : {}),
      date: draft.date,
      quantity,
      price: parsed.ok ? parsed.paise : 0,
      isGift: draft.isGift,
      isIPO: draft.isIPO,
    });
  }

  return failed ? { errors } : { lots };
};
