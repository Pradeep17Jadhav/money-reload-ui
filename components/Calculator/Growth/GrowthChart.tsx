"use client";

import type { GrowthRow } from "@/sdk/finance/growth";
import SeriesChart from "./SeriesChart";

type Props = {
  rows: GrowthRow[];
  investedLabel: string;
  gainLabel: string;
};

/** Stacked area: what was paid in, and the gain on top of it, at the end of every year. */
const GrowthChart = ({ rows, investedLabel, gainLabel }: Props) => (
  <SeriesChart
    label={`${investedLabel} and ${gainLabel} by year`}
    testId="growth-chart"
    rows={rows.map((row) => ({
      year: row.year,
      invested: row.invested,
      gain: Math.max(0, row.gain),
    }))}
    xKey="year"
    stacked
    series={[
      { key: "invested", label: investedLabel, color: "var(--chart-2)" },
      { key: "gain", label: gainLabel, color: "var(--chart-1)" },
    ]}
  />
);

export default GrowthChart;
