"use client";

import { useCallback, useMemo, useState } from "react";
import { LineChart } from "uireload/components/line-chart";
import PanelHead from "@/components/Common/PanelHead/PanelHead";
import RangeTabs from "@/components/Charts/RangeTabs";
import { formatChartPaise } from "@/components/Charts/chartMoney";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import { largestShares } from "@/components/Overview/overviewHelpers";
import { isFixedReturn } from "@/components/Investments/helpers/investmentProjection";
import { LoadingState } from "@/components/Workspace";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { getInvestmentHistory } from "@/services/finance/portfolio";
import type { AuthedRequest } from "@/services/finance/records";
import type { Investment } from "@/types/FinanceTypes";
import type { PriceStatus } from "@/types/PriceTypes";
import type { HistoryRange } from "@/types/PortfolioTypes";
import { worthOverTime } from "./worthOverTime";

import shared from "@/components/Stocks/Stocks.module.css";

type Props = {
  /** The kinds that count, by the ids of `useInvestmentOverview`. A stable array. */
  kinds: { id: string; label: string; value: number }[];
  /** The listed holdings, when a kind of theirs is among `kinds`. */
  holdings?: Investment[];
  /** Changes when prices were fetched again. */
  reloadToken?: number;
};

/** A number that changes with the holdings and their prices, for `reloadToken`. */
export const historyToken = (summary: { invested: number; prices?: PriceStatus }): number =>
  summary.invested + Date.parse(summary.prices?.fetchedAt ?? "1970-01-01");

const VIEWS = [
  { value: "total", label: "Total" },
  { value: "kinds", label: "By kind" },
];

const NO_HOLDINGS: Investment[] = [];

/** What the chosen kinds were worth over time, next to what was put into them. */
const InvestmentHistoryPanel = ({ kinds, holdings = NO_HOLDINGS, reloadToken }: Props) => {
  const [range, setRange] = useState<HistoryRange>("1y");
  const [view, setView] = useState("total");
  const load = useCallback(
    (request: AuthedRequest) => getInvestmentHistory(request, range),
    [range],
  );
  const { data, isLoading, error } = useCachedRequest(
    `investments.history::${range}`,
    load,
    reloadToken,
  );

  const points = useMemo(
    () =>
      worthOverTime(
        data?.points ?? [],
        kinds.map(({ id }) => id),
        holdings,
      ),
    [data, holdings, kinds],
  );
  const labels = useMemo(() => points.map(({ date }) => new Date(date)), [points]);
  const isByKind = view === "kinds" && kinds.length > 1;

  const series = useMemo(() => {
    if (!isByKind) {
      return [
        {
          label: "Worth",
          color: "var(--chart-1)",
          type: "area" as const,
          values: points.map(({ value }) => value),
        },
        {
          label: "Put in",
          color: "var(--foreground-caption)",
          dashed: true,
          values: points.map(({ invested }) => invested),
        },
      ];
    }
    // The same groups and colours as in the ring of what it is worth today.
    const shares = largestShares(kinds);
    const own = new Set(shares.map(({ id }) => id));
    return shares.map(({ id, label, color }) => ({
      id,
      label,
      color,
      values: points.map(({ byKind }) =>
        byKind.reduce((sum, { value }, index) => {
          const kindId = kinds[index].id;
          return kindId === id || (id === "rest" && !own.has(kindId)) ? sum + value : sum;
        }, 0),
      ),
    }));
  }, [isByKind, kinds, points]);

  const missing = Object.entries(data?.missing ?? {}).flatMap(([id, names]) =>
    kinds.some((kind) => kind.id === id) ? names : [],
  );
  const hasOwnValues = holdings.some(
    ({ type }) => !isFixedReturn(type) && kinds.some(({ id }) => id === `type:${type}`),
  );

  return (
    <section className={shared.panel} data-testid="investment-history">
      <PanelHead title="Worth over time">
        <RangeTabs value={range} onChange={setRange} />
      </PanelHead>
      {isLoading ? (
        <LoadingState label="Loading history" />
      ) : points.length > 1 ? (
        <>
          {kinds.length > 1 && (
            <SegmentedTabs
              options={VIEWS}
              value={view}
              onChange={setView}
              align="start"
              ariaLabel="What the chart shows"
            />
          )}
          <LineChart
            key={String(isByKind)}
            type={isByKind ? "area" : "line"}
            stacked={isByKind}
            min={isByKind ? 0 : undefined}
            label="Worth of your investments over time"
            labels={labels}
            series={series}
            formatValue={formatChartPaise}
            locale="en-IN"
            timeZone="UTC"
          />
        </>
      ) : (
        <p className={shared.muted}>
          {error ?? "Nothing to draw yet. The chart starts with your first purchase."}
        </p>
      )}
      {missing.length > 0 && (
        <p className={shared.muted}>
          No past prices yet for {missing.join(", ")}, so it counts at what you paid until today.
          Refresh the prices on its page to fetch them.
        </p>
      )}
      {hasOwnValues && (
        <p className={shared.muted}>
          What you value yourself is drawn as a straight line from what you paid to its value today.
        </p>
      )}
    </section>
  );
};

export default InvestmentHistoryPanel;
