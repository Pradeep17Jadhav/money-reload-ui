import { purityLabel } from "@/constants/gold";
import { goldWorth, rateOfFineness } from "@/sdk/finance/gold";
import type { GoldHolding } from "@/types/GoldTypes";
import type { GoldRateHistory } from "@/types/HistoryTypes";

type RatePoint = GoldRateHistory["points"][number];

/** Lines a chart can hold before it is hard to tell them apart. */
export const MAX_LINES = 7;

/** "22K", without the number stamped on it. */
const karat = (fineness: number) => purityLabel(fineness).split(",")[0];

/** The price of a gram of each purity owned, with 24K always there to compare. */
export const priceLines = (points: RatePoint[], items: GoldHolding[]) => {
  const purities = new Map([["24K", 1000]]);
  for (const { fineness } of items) {
    if (!purities.has(karat(fineness))) purities.set(karat(fineness), fineness);
  }
  return [...purities]
    .sort(([, a], [, b]) => b - a)
    .slice(0, MAX_LINES)
    .map(([label, fineness]) => ({
      id: label,
      label,
      values: points.map(({ perGram }) => rateOfFineness(perGram, fineness)),
    }));
};

const worthOf = ({ figures, fineness, purchaseDate }: GoldHolding, { date, perGram }: RatePoint) =>
  purchaseDate > date ? null : goldWorth(figures.grams, fineness, perGram);

const sumOf = (values: (number | null)[]) =>
  values.reduce<number | null>((sum, value) => (value === null ? sum : (sum ?? 0) + value), null);

/** The largest first. */
export const byWorth = (items: GoldHolding[]) =>
  [...items].sort(
    (a, b) => (b.figures.worth ?? b.figures.cost) - (a.figures.worth ?? a.figures.cost),
  );

/** What each item was worth from the day it was bought, with the smallest ones together. */
export const itemLines = (points: RatePoint[], items: GoldHolding[]) => {
  const sorted = byWorth(items);
  const own = sorted.length > MAX_LINES + 1 ? sorted.slice(0, MAX_LINES) : sorted;
  const rest = sorted.slice(own.length);
  return [
    ...own.map((item) => ({
      id: item.id,
      label: item.name,
      values: points.map((point) => worthOf(item, point)),
    })),
    ...(rest.length > 0
      ? [
          {
            id: "rest",
            label: `${rest.length} others`,
            values: points.map((point) => sumOf(rest.map((item) => worthOf(item, point)))),
          },
        ]
      : []),
  ];
};

/** All of it together, next to what had been paid by then. */
export const totalLines = (points: RatePoint[], items: GoldHolding[]) => ({
  worth: points.map((point) => sumOf(items.map((item) => worthOf(item, point)))),
  paid: points.map(({ date }) =>
    sumOf(items.map(({ figures, purchaseDate }) => (purchaseDate > date ? null : figures.cost))),
  ),
});
