"use client";

import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import type { HistoryRange } from "@/types/PortfolioTypes";

const RANGES: { value: HistoryRange; label: string }[] = [
  { value: "6mo", label: "6M" },
  { value: "1y", label: "1Y" },
  { value: "3y", label: "3Y" },
  { value: "5y", label: "5Y" },
];

type Props = { value: HistoryRange; onChange: (range: HistoryRange) => void };

/** How far back a chart goes. */
const RangeTabs = ({ value, onChange }: Props) => (
  <SegmentedTabs
    options={RANGES}
    value={value}
    onChange={(next) => onChange(next as HistoryRange)}
    align="start"
    ariaLabel="History range"
  />
);

export default RangeTabs;
