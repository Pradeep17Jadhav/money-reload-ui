import { tagLabel } from "@/constants/tags";
import { humaniseEnumValue } from "@/helpers/dates";

/** Card spending that only a bill shows, which has no tag of its own. */
export const UNLISTED_CARD_SPENDING = "unlisted_card_spending";

/** What spending under a tag is called on screen. */
export const spendingLabel = (tagId: string): string =>
  tagId === UNLISTED_CARD_SPENDING
    ? "Card bills, no details"
    : (tagLabel(tagId) ?? humaniseEnumValue(tagId));

export type Share = { id: string; label: string; value: number; color: string };

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];

/** The largest parts of a whole, with the small ones together as "Other". */
export const largestShares = (parts: { id: string; label: string; value: number }[]): Share[] => {
  const sorted = parts.filter(({ value }) => value > 0).sort((a, b) => b.value - a.value);
  // One part too many is shown as itself: "Other" would take the same room.
  const shown = sorted.slice(0, COLORS.length);
  const rest = sorted.slice(COLORS.length);
  const other = rest.reduce((sum, { value }) => sum + value, 0);

  return [
    ...shown.map((part, index) => ({ ...part, color: COLORS[index] })),
    ...(other > 0
      ? [
          {
            id: "rest",
            label: rest.length === 1 ? rest[0].label : `${rest.length} others`,
            value: other,
            color: "var(--chart-rest, var(--foreground-caption))",
          },
        ]
      : []),
  ];
};

const compact = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  notation: "compact",
  maximumFractionDigits: 1,
});

/** Paise as "₹2.5L", for an axis or the middle of a ring. */
export const shortMoney = (paise: number): string => compact.format(paise / 100);
