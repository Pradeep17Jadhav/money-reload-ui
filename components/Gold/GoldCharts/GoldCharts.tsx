"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BarChart } from "uireload/components/bar-chart";
import { LineChart } from "uireload/components/line-chart";
import RangeTabs from "@/components/Charts/RangeTabs";
import { formatChartPaise } from "@/components/Charts/chartMoney";
import PanelHead from "@/components/Common/PanelHead/PanelHead";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import { LoadingState } from "@/components/Workspace";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { getGoldHistory } from "@/services/finance/gold";
import type { AuthedRequest } from "@/services/finance/records";
import type { GoldHolding } from "@/types/GoldTypes";
import type { GoldRateHistory } from "@/types/HistoryTypes";
import type { HistoryRange } from "@/types/PortfolioTypes";
import { byWorth, itemLines, MAX_LINES, priceLines, totalLines } from "./goldSeries";

import shared from "@/components/Stocks/Stocks.module.css";

type Props = {
  items: GoldHolding[];
  /** Changes when prices were fetched again or the user's own rate changed. */
  reloadToken: number;
  /** Called when no past price is stored yet. */
  onNoHistory: () => void;
};

const VIEWS = [
  { value: "items", label: "Each item" },
  { value: "total", label: "Together" },
];

const NO_POINTS: GoldRateHistory["points"] = [];

const LINE_PROPS = {
  formatValue: formatChartPaise,
  locale: "en-IN",
  timeZone: "UTC",
} as const;

/** The gold price by purity, what each item was worth since it was bought, and what each made. */
const GoldCharts = ({ items, reloadToken, onNoHistory }: Props) => {
  const [range, setRange] = useState<HistoryRange>("1y");
  const [view, setView] = useState("items");
  const load = useCallback((request: AuthedRequest) => getGoldHistory(request, range), [range]);
  const { data, isLoading, isFetching, error } = useCachedRequest(
    `gold.history::${range}`,
    load,
    reloadToken,
  );
  const points = data?.points ?? NO_POINTS;

  const isMissing = !isFetching && data !== null && points.length === 0;
  useEffect(() => {
    if (isMissing) onNoHistory();
  }, [isMissing, onNoHistory]);

  const labels = useMemo(() => points.map(({ date }) => new Date(date)), [points]);
  const prices = useMemo(() => priceLines(points, items), [items, points]);
  const isTotal = view === "total" || items.length === 1;
  const worth = useMemo(() => {
    if (!isTotal) return itemLines(points, items);
    const total = totalLines(points, items);
    return [
      { label: "Worth", color: "var(--chart-1)", type: "area" as const, values: total.worth },
      { label: "Paid", color: "var(--foreground-caption)", dashed: true, values: total.paid },
    ];
  }, [isTotal, items, points]);
  const compared = byWorth(items).slice(0, MAX_LINES + 1);

  return (
    <>
      <section className={shared.panel} data-testid="gold-price-chart">
        <PanelHead title="Price of a gram">
          <RangeTabs value={range} onChange={setRange} />
        </PanelHead>
        {isLoading ? (
          <LoadingState label="Loading past prices" />
        ) : points.length > 1 ? (
          <LineChart
            {...LINE_PROPS}
            legend="top"
            label="Price of a gram of gold by purity, before GST"
            labels={labels}
            series={prices}
          />
        ) : (
          <p className={shared.muted}>
            {error ?? "No past prices yet. They come with the next refresh of the gold rate."}
          </p>
        )}
        <p className={shared.muted}>
          Before GST, with the import duty of each day: 15% since 13 May 2026, 6% from 24 July 2024,
          15% from July 2022 and 10.75% before.
        </p>
      </section>

      {items.length > 0 && points.length > 1 && (
        <section className={shared.panel} data-testid="gold-worth-chart">
          <PanelHead title="What your gold was worth">
            {items.length > 1 && (
              <SegmentedTabs
                options={VIEWS}
                value={view}
                onChange={setView}
                align="start"
                ariaLabel="What the chart shows"
              />
            )}
          </PanelHead>
          <LineChart
            {...LINE_PROPS}
            key={String(isTotal)}
            label="Worth of your gold since you bought it"
            labels={labels}
            series={worth}
          />
          <p className={shared.muted}>Each line starts on the day you bought the item.</p>
        </section>
      )}

      {items.length > 1 && (
        <section className={shared.panel} data-testid="gold-gain-chart">
          <PanelHead
            title="Paid and worth now"
            hint={items.length > compared.length ? `Largest ${compared.length}` : "By item"}
          />
          <BarChart
            orientation="horizontal"
            label="What you paid for each item, and what it is worth now"
            labels={compared.map(({ name }) => name)}
            series={[
              {
                label: "Paid",
                color: "var(--chart-2)",
                values: compared.map(({ figures }) => figures.cost),
              },
              {
                label: "Worth now",
                color: "var(--chart-1)",
                values: compared.map(({ figures }) => figures.worth ?? 0),
              },
            ]}
            formatValue={formatChartPaise}
          />
        </section>
      )}
    </>
  );
};

export default GoldCharts;
