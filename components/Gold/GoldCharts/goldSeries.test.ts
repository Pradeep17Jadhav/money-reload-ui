import type { GoldHolding } from "@/types/GoldTypes";
import { itemLines, priceLines, totalLines } from "./goldSeries";

const points = [
  { date: "2026-01-01", perGram: 1_000_000 },
  { date: "2026-02-01", perGram: 1_100_000 },
];
const item = (id: string, purchaseDate: string, fineness = 916, grams = 10) =>
  ({
    id,
    name: id,
    purchaseDate,
    fineness,
    figures: { grams, cost: 5_000_000, worth: grams * fineness * 1_100 },
  }) as GoldHolding;

describe("gold charts", () => {
  it("prices a gram of every purity owned, and 24K", () => {
    const lines = priceLines(points, [
      item("chain", "2025-01-01", 916),
      item("ring", "2025-01-01", 750),
      item("coin", "2025-01-01", 999.9),
    ]);
    expect(lines.map(({ label }) => label)).toEqual(["24K", "22K", "18K"]);
    expect(lines[1].values).toEqual([916_000, 1_007_600]);
  });

  it("draws each item from the day it was bought", () => {
    const items = [item("old", "2025-01-01"), item("new", "2026-01-15")];
    expect(itemLines(points, items).map(({ values }) => values)).toEqual([
      [9_160_000, 10_076_000],
      [null, 10_076_000],
    ]);
    expect(totalLines(points, items)).toEqual({
      worth: [9_160_000, 20_152_000],
      paid: [5_000_000, 10_000_000],
    });
  });

  it("puts the smallest items together when there are many", () => {
    const items = Array.from({ length: 10 }, (_, index) =>
      item(`i${index}`, "2025-01-01", 916, 10 - index),
    );
    const lines = itemLines(points, items);
    expect(lines).toHaveLength(8);
    expect(lines.at(-1)).toMatchObject({ label: "3 others", values: [5_496_000, 6_045_600] });
  });
});
