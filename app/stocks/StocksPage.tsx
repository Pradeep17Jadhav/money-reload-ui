"use client";

import { useMemo, useState } from "react";
import { ActionButton } from "@/components/Elements";
import Link from "next/link";
import CandlestickChartOutlinedIcon from "uireload/icons/CandlestickChartOutlined";
import DownloadIcon from "uireload/icons/Download";
import FileUploadOutlinedIcon from "uireload/icons/FileUploadOutlined";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import AddButton from "@/components/Common/AddButton/AddButton";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";
import IndexStrip from "@/components/Stocks/IndexStrip/IndexStrip";
import PortfolioHero from "@/components/Stocks/PortfolioHero/PortfolioHero";
import HoldingsTable from "@/components/Stocks/HoldingsTable/HoldingsTable";
import InvestmentHistoryPanel, {
  historyToken,
} from "@/components/Investments/InvestmentHistory/InvestmentHistoryPanel";
import MarketInsights from "@/components/Stocks/MarketInsights/MarketInsights";
import PurchaseGroups from "@/components/Stocks/PurchaseGroups/PurchaseGroups";
import ImportDialog from "@/components/Stocks/ImportDialog/ImportDialog";
import Watchlist from "@/components/Stocks/Watchlist/Watchlist";
import { downloadText } from "@/helpers/download";
import { todayAsDateOnly } from "@/helpers/dates";
import { holdingsToCsv } from "@/sdk/finance/stocks";
import PriceRefresh from "@/components/Prices/PriceRefresh/PriceRefresh";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { useStockPortfolio } from "@/hooks/Finance/useStockPortfolio";
import { getStockTrends } from "@/services/finance/stocks";
import type { AuthedRequest } from "@/services/finance/records";
import { PATHS } from "@/constants/path";

import styles from "./StocksPage.module.css";

const VIEWS = [
  { value: "holdings", label: "Holdings" },
  { value: "insights", label: "Today" },
  { value: "purchases", label: "Purchases" },
  { value: "watchlist", label: "Watchlist" },
];

const HISTORY_KINDS = [{ id: "stocks", label: "Stocks", value: 0 }];

const loadTrends = (request: AuthedRequest) => getStockTrends(request);

/** `/stocks`: the share portfolio at live prices, with today's movers and purchase history. */
const StocksPage = () => {
  const { portfolio, indices, isLoading, error, refetch, refreshPrices } =
    useStockPortfolio();
  const [view, setView] = useState("holdings");
  const [importOpen, setImportOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [showSoldOut, setShowSoldOut] = useState(false);

  // Read again when the holdings or their prices change. Without it the table just has no lines.
  const { data: trendData } = useCachedRequest(
    "stocks.trends",
    loadTrends,
    portfolio ? historyToken(portfolio.summary) : 0,
  );
  const trends = useMemo(
    () =>
      Object.fromEntries(
        (trendData?.items ?? []).map(({ id, closes }) => [id, closes]),
      ),
    [trendData],
  );

  const allHoldings = portfolio?.items ?? [];
  // Fully sold holdings stay for their realised P&L but are out of the way by default.
  const holdings = allHoldings.filter(
    (holding) => holding.figures.quantity > 0,
  );
  const soldOut = allHoldings.length - holdings.length;

  return (
    <RequireAuth>
      <WorkspacePage
        title="Stocks"
        subtitle="Your shares at live market prices: what you put in, what it is worth and how today went."
        actions={
          <>
            <PriceRefresh
              status={portfolio?.summary.prices}
              onRefresh={refreshPrices}
            />
            {allHoldings.length > 0 ? (
              <ActionButton
                size="sm"
                variant="outline"
                onClick={() =>
                  downloadText(
                    `stocks-${todayAsDateOnly()}.csv`,
                    holdingsToCsv(allHoldings),
                  )
                }
                startIcon={<DownloadIcon />}
              >
                <span>Export</span>
              </ActionButton>
            ) : null}
            <ActionButton
              size="sm"
              variant="outline"
              onClick={() => setImportOpen(true)}
              startIcon={<FileUploadOutlinedIcon />}
            >
              <span>Import</span>
            </ActionButton>
            <AddButton href={PATHS.STOCKS_NEW}>Add stock</AddButton>
          </>
        }
      >
        <div className={styles.page}>
          <IndexStrip indices={indices} />
          {error ? <ErrorBanner>{error}</ErrorBanner> : null}
          <DialogBanner message={notice} severity="warning" />

          {isLoading ? (
            <LoadingState label="Loading your portfolio" />
          ) : allHoldings.length === 0 ? (
            <EmptyState
              icon={<CandlestickChartOutlinedIcon size="1.5rem" />}
              title="No stocks yet."
              message={
                <>
                  Add a purchase or import your broker&apos;s holdings file to
                  see live value, profit and today&apos;s move.
                </>
              }
              action={<AddButton href={PATHS.STOCKS_NEW}>Add stock</AddButton>}
              testId="stocks-empty"
            />
          ) : portfolio ? (
            <>
              <PortfolioHero summary={portfolio.summary} />
              <SegmentedTabs
                options={VIEWS}
                value={view}
                onChange={setView}
                align="start"
                ariaLabel="Stocks view"
              />
              {view === "holdings" ? (
                <>
                  <HoldingsTable
                    holdings={showSoldOut ? allHoldings : holdings}
                    trends={trends}
                  />
                  {soldOut > 0 ? (
                    <ActionButton
                      size="sm"
                      onClick={() => setShowSoldOut((current) => !current)}
                    >
                      {showSoldOut
                        ? "Hide sold-out holdings"
                        : `Show ${soldOut} sold-out holding${soldOut === 1 ? "" : "s"}`}
                    </ActionButton>
                  ) : null}
                  <InvestmentHistoryPanel
                    kinds={HISTORY_KINDS}
                    reloadToken={historyToken(portfolio.summary)}
                  />
                </>
              ) : null}
              {view === "insights" ? (
                <MarketInsights
                  summary={portfolio.summary}
                  holdings={holdings}
                />
              ) : null}
              {view === "purchases" ? (
                <PurchaseGroups holdings={allHoldings} />
              ) : null}
              {view === "watchlist" ? <Watchlist /> : null}
              <p className={styles.footnote}>
                Prices come from a public market feed and may be delayed.
                Holdings without a price are left out of the current value and
                P&amp;L. See{" "}
                <Link href={PATHS.INVESTMENTS}>all investments</Link>,{" "}
                <Link href={PATHS.PORTFOLIO}>portfolio and capital gains</Link>.
              </p>
            </>
          ) : null}
        </div>
      </WorkspacePage>

      <ImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={(result) => {
          setImportOpen(false);
          setNotice(
            `Imported ${result.rows} row${result.rows === 1 ? "" : "s"}: ${result.created} new holding${result.created === 1 ? "" : "s"}, ${result.updated} updated.`,
          );
          refetch();
        }}
      />
    </RequireAuth>
  );
};

export default StocksPage;
