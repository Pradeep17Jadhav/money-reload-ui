"use client";

import { useCallback, useMemo, useState } from "react";
import { LineChart } from "uireload/components/line-chart";
import PanelHead from "@/components/Common/PanelHead/PanelHead";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import { ActionButton } from "@/components/Elements";
import { ErrorBanner, LoadingState } from "@/components/Workspace";
import { formatDateOnly, formatTimestamp } from "@/helpers/dates";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { formatNav } from "@/sdk/finance/mutualFunds";
import { getSchemeSeries } from "@/services/finance/mutualFunds";
import type { AuthedRequest } from "@/services/finance/records";
import type { SchemeSeries } from "@/types/MutualFundTypes";
import shared from "@/components/Stocks/Stocks.module.css";
import styles from "./NavHistoryPanel.module.css";
import {
  DEFAULT_NAV_RANGE,
  NAV_RANGES,
  type NavRange,
  normaliseSeries,
  seriesInRange,
} from "./navSeries";

/**
 * The fund's NAV over time, from the stored history. Missing days are left out, not drawn as
 * zero. Opening it may ask the server to fill missing business days, at most once an hour.
 */
const NavHistoryPanel = ({ schemeCode }: { schemeCode: string }) => {
  const [range, setRange] = useState<NavRange>(DEFAULT_NAV_RANGE);
  const load = useCallback(
    (request: AuthedRequest) => getSchemeSeries(request, schemeCode),
    [schemeCode],
  );
  const { data, error, isLoading, refetch } = useCachedRequest<SchemeSeries>(
    `funds.series.v1::${schemeCode}`,
    load,
  );

  // A saved answer of another shape is read safely: anything missing is simply absent.
  const series = useMemo(() => normaliseSeries(data), [data]);
  const shown = useMemo(
    () => seriesInRange(series.points, range),
    [series.points, range],
  );
  const labels = useMemo(
    () => shown.map((point) => new Date(`${point.date}T00:00:00Z`)),
    [shown],
  );
  const chartSeries = useMemo(
    () => [
      {
        label: "NAV",
        color: "var(--chart-1)",
        values: shown.map((point) => point.nav),
      },
    ],
    [shown],
  );

  const newest = shown[shown.length - 1];
  const hasHistory = series.points.length > 0;

  let body;
  if (isLoading) {
    body = <LoadingState label="Loading NAV history" />;
  } else if (!hasHistory) {
    body = (
      <p className={shared.muted} data-testid="nav-history-empty">
        {error
          ? "NAV history could not be loaded."
          : "No NAV history is stored for this fund yet."}
      </p>
    );
  } else if (shown.length === 1 && newest !== undefined) {
    body = (
      <p className={styles.single} data-testid="nav-history-single">
        Latest NAV {formatNav(newest.nav)} on {formatDateOnly(newest.date)}. A
        chart needs at least two NAVs.
      </p>
    );
  } else {
    body = (
      <figure className={styles.chart} data-testid="nav-history-chart">
        <LineChart
          formatValue={(value) => formatNav(value)}
          label="NAV over time"
          labels={labels}
          locale="en-IN"
          series={chartSeries}
          timeZone="UTC"
        />
      </figure>
    );
  }

  return (
    <section className={shared.panel} data-testid="nav-history">
      <PanelHead
        title="NAV history"
        hint={
          series.fetchedAt
            ? `Checked ${formatTimestamp(series.fetchedAt)}`
            : undefined
        }
      />
      {hasHistory ? (
        <SegmentedTabs
          options={NAV_RANGES}
          value={range}
          onChange={(next) => setRange(next as NavRange)}
          align="start"
          ariaLabel="NAV history range"
        />
      ) : null}
      {error && hasHistory ? (
        <ErrorBanner testId="nav-history-error">
          {error}{" "}
          <ActionButton size="sm" variant="outline" onClick={refetch}>
            Try again
          </ActionButton>
        </ErrorBanner>
      ) : null}
      {body}
    </section>
  );
};

export default NavHistoryPanel;
