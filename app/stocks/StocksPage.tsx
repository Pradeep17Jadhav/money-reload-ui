"use client";

import { useState } from "react";
import Link from "next/link";
import CandlestickChartOutlinedIcon from "@mui/icons-material/CandlestickChartOutlined";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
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
import MarketInsights from "@/components/Stocks/MarketInsights/MarketInsights";
import PurchaseGroups from "@/components/Stocks/PurchaseGroups/PurchaseGroups";
import ImportDialog from "@/components/Stocks/ImportDialog/ImportDialog";
import Watchlist from "@/components/Stocks/Watchlist/Watchlist";
import { downloadText } from "@/helpers/download";
import { todayAsDateOnly } from "@/helpers/dates";
import { holdingsToCsv } from "@/sdk/finance/stocks";
import { useStockPortfolio } from "@/hooks/Finance/useStockPortfolio";
import { PATHS } from "@/constants/path";

import styles from "./StocksPage.module.css";

const VIEWS = [
  { value: "holdings", label: "Holdings" },
  { value: "insights", label: "Today" },
  { value: "purchases", label: "Purchases" },
  { value: "watchlist", label: "Watchlist" },
];

/** `/stocks`: the share portfolio at live prices, with today's movers and purchase history. */
const StocksPage = () => {
  const { portfolio, indices, isLoading, isRefreshing, error, refetch } =
    useStockPortfolio();
  const [view, setView] = useState("holdings");
  const [importOpen, setImportOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [showSoldOut, setShowSoldOut] = useState(false);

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
            <button
              type="button"
              className={styles.ghostButton}
              onClick={() => void refetch()}
              disabled={isRefreshing}
              aria-label="Refresh prices"
            >
              <RefreshRoundedIcon fontSize="small" />
              <span>{isRefreshing ? "Refreshing…" : "Refresh"}</span>
            </button>
            {allHoldings.length > 0 ? (
              <button
                type="button"
                className={styles.ghostButton}
                onClick={() =>
                  downloadText(
                    `stocks-${todayAsDateOnly()}.csv`,
                    holdingsToCsv(allHoldings),
                  )
                }
              >
                <FileDownloadOutlinedIcon fontSize="small" />
                <span>Export</span>
              </button>
            ) : null}
            <button
              type="button"
              className={styles.ghostButton}
              onClick={() => setImportOpen(true)}
            >
              <UploadFileOutlinedIcon fontSize="small" />
              <span>Import</span>
            </button>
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
              icon={<CandlestickChartOutlinedIcon />}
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
                  />
                  {soldOut > 0 ? (
                    <button
                      type="button"
                      className={styles.linkButton}
                      onClick={() => setShowSoldOut((current) => !current)}
                    >
                      {showSoldOut
                        ? "Hide sold-out holdings"
                        : `Show ${soldOut} sold-out holding${soldOut === 1 ? "" : "s"}`}
                    </button>
                  ) : null}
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
          void refetch();
        }}
      />
    </RequireAuth>
  );
};

export default StocksPage;
