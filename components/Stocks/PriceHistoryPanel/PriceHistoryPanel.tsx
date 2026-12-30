"use client";

import { useCallback, useMemo, useState } from "react";
import { LineChart } from "uireload/components/line-chart";
import PanelHead from "@/components/Common/PanelHead/PanelHead";
import RangeTabs from "@/components/Charts/RangeTabs";
import { formatChartPaise } from "@/components/Charts/chartMoney";
import { LoadingState } from "@/components/Workspace";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { getStockHistory } from "@/services/finance/stocks";
import type { AuthedRequest } from "@/services/finance/records";
import type { HistoryRange } from "@/types/PortfolioTypes";

import shared from "@/components/Stocks/Stocks.module.css";

type Props = {
  id: string;
  symbol: string;
  /** Paise. `null` when no shares are held. */
  averagePrice: number | null;
  /** Changes when prices were fetched again. */
  reloadToken?: number;
};

/** The share's closing price over time, against what was paid for it on average. */
const PriceHistoryPanel = ({
  id,
  symbol,
  averagePrice,
  reloadToken,
}: Props) => {
  const [range, setRange] = useState<HistoryRange>("1y");
  const load = useCallback(
    (request: AuthedRequest) => getStockHistory(request, id, range),
    [id, range],
  );
  const { data, isLoading, error } = useCachedRequest(
    `stocks.history::${id}::${range}`,
    load,
    reloadToken,
  );

  const points = useMemo(() => data?.points ?? [], [data]);
  const labels = useMemo(
    () => points.map(({ date }) => new Date(date)),
    [points],
  );
  const series = useMemo(
    () => [
      {
        label: "Closing price",
        color: "var(--chart-1)",
        type: "area" as const,
        values: points.map(({ close }) => close),
      },
      ...(averagePrice === null
        ? []
        : [
            {
              label: "Your average",
              color: "var(--foreground-caption)",
              dashed: true,
              values: points.map(() => averagePrice),
            },
          ]),
    ],
    [points, averagePrice],
  );

  return (
    <section className={shared.panel} data-testid="stock-price-history">
      <PanelHead title="Price history">
        <RangeTabs value={range} onChange={setRange} />
      </PanelHead>
      {isLoading ? (
        <LoadingState label="Loading price history" />
      ) : points.length > 1 ? (
        <LineChart
          label={`${symbol} closing price over time`}
          labels={labels}
          series={series}
          formatValue={formatChartPaise}
          locale="en-IN"
          timeZone="UTC"
        />
      ) : (
        <p className={shared.muted}>
          {error ??
            "No past prices yet. They are fetched with the next price refresh."}
        </p>
      )}
    </section>
  );
};

export default PriceHistoryPanel;
