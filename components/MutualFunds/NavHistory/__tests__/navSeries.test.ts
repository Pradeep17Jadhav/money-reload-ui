import {
  normaliseSeries,
  seriesInRange,
} from "@/components/MutualFunds/NavHistory/navSeries";

describe("normaliseSeries", () => {
  it.each([
    ["undefined", undefined],
    ["null", null],
    ["a string", "points"],
    ["an object without points", { fetchedAt: "2026-12-28T09:00:00.000Z" }],
  ])("reads %s as an empty series", (_label, raw) => {
    expect(normaliseSeries(raw).points).toEqual([]);
  });

  it("drops points that lack a day or a finite NAV, and sorts the rest oldest first", () => {
    const series = normaliseSeries({
      points: [
        { date: "2025-06-03", nav: 57 },
        { date: "2025-06-02" },
        { nav: 50 },
        { date: "not a date", nav: 1 },
        { date: "2025-06-01", nav: Number.NaN },
        null,
        { date: "2025-06-02", nav: 55 },
      ],
      fetchedAt: "2026-12-28T09:00:00.000Z",
    });
    expect(series.points).toEqual([
      { date: "2025-06-02", nav: 55 },
      { date: "2025-06-03", nav: 57 },
    ]);
    expect(series.fetchedAt).toBe("2026-12-28T09:00:00.000Z");
  });

  it("ignores a fetch time that is not a date", () => {
    expect(
      normaliseSeries({ points: [], fetchedAt: "soon" }).fetchedAt,
    ).toBeNull();
  });
});

describe("seriesInRange", () => {
  const points = [
    { date: "2025-01-02", nav: 10 },
    { date: "2025-05-30", nav: 20 },
    { date: "2025-06-02", nav: 30 },
  ];

  it("counts back from the newest point, so a range never depends on today", () => {
    expect(seriesInRange(points, "30d").map((p) => p.nav)).toEqual([20, 30]);
    expect(seriesInRange(points, "6m").map((p) => p.nav)).toEqual([10, 20, 30]);
    expect(seriesInRange(points, "1y").map((p) => p.nav)).toEqual([10, 20, 30]);
  });

  it("returns everything for All, and nothing for an empty series", () => {
    expect(seriesInRange(points, "all")).toHaveLength(3);
    expect(seriesInRange([], "1y")).toEqual([]);
  });
});
