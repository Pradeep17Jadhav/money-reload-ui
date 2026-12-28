import type { SchemeSeries, SchemeSeriesPoint } from "@/types/MutualFundTypes";

export type NavRange = "30d" | "6m" | "1y" | "all";

export const NAV_RANGES: { value: NavRange; label: string }[] = [
  { value: "30d", label: "30D" },
  { value: "6m", label: "6M" },
  { value: "1y", label: "1Y" },
  { value: "all", label: "All" },
];

/** The range the chart opens on. */
export const DEFAULT_NAV_RANGE: NavRange = "1y";

const DAY_MS = 24 * 60 * 60 * 1000;
const RANGE_DAYS: Record<Exclude<NavRange, "all">, number> = {
  "30d": 30,
  "6m": 182,
  "1y": 365,
};

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export interface NavSeries {
  points: SchemeSeriesPoint[];
  fetchedAt: string | null;
}

/**
 * Reads a series saved by an earlier version of the app, or a partial one. A point that lacks a
 * day or a finite NAV is dropped, so the chart never sees a missing field. Oldest first.
 */
export function normaliseSeries(raw: unknown): NavSeries {
  if (typeof raw !== "object" || raw === null)
    return { points: [], fetchedAt: null };
  const record = raw as Partial<Record<keyof SchemeSeries, unknown>>;
  const points: SchemeSeriesPoint[] = [];
  if (Array.isArray(record.points)) {
    for (const item of record.points) {
      if (typeof item !== "object" || item === null) continue;
      const { date, nav } = item as { date?: unknown; nav?: unknown };
      if (typeof date !== "string" || !DATE_ONLY.test(date)) continue;
      if (typeof nav !== "number" || !Number.isFinite(nav)) continue;
      points.push({ date, nav });
    }
  }
  points.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const fetchedAt =
    typeof record.fetchedAt === "string" &&
    !Number.isNaN(Date.parse(record.fetchedAt))
      ? record.fetchedAt
      : null;
  return { points, fetchedAt };
}

/** The points within a range counted back from the newest one. Gaps stay gaps. */
export function seriesInRange(
  points: readonly SchemeSeriesPoint[],
  range: NavRange,
): SchemeSeriesPoint[] {
  const newest = points[points.length - 1];
  if (range === "all" || newest === undefined) return [...points];
  const from = Date.parse(newest.date) - RANGE_DAYS[range] * DAY_MS;
  return points.filter((point) => Date.parse(point.date) >= from);
}
