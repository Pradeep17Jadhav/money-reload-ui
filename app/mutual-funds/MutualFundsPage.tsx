"use client";

import { useState } from "react";
import Link from "next/link";
import DonutSmallOutlinedIcon from "@mui/icons-material/DonutSmallOutlined";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import AddButton from "@/components/Common/AddButton/AddButton";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";
import PortfolioHero from "@/components/Stocks/PortfolioHero/PortfolioHero";
import FundsTable from "@/components/MutualFunds/FundsTable";
import CategoryBars from "@/components/MutualFunds/CategoryBars";
import FundImportDialog from "@/components/MutualFunds/FundImportDialog";
import { useFundPortfolio } from "@/hooks/Finance/useFundPortfolio";
import { PATHS } from "@/constants/path";

import shared from "@/components/Stocks/Stocks.module.css";
import styles from "@/app/stocks/StocksPage.module.css";

/** `/mutual-funds`: funds and SIPs at the latest NAV, with the split by category. */
const MutualFundsPage = () => {
  const { portfolio, isLoading, error, refetch } = useFundPortfolio();
  const [importOpen, setImportOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [showRedeemed, setShowRedeemed] = useState(false);

  const all = portfolio?.items ?? [];
  const held = all.filter((fund) => fund.figures.units > 0);
  const redeemed = all.length - held.length;

  return (
    <RequireAuth>
      <WorkspacePage
        title="Mutual Funds"
        subtitle="Your funds and SIPs at the latest NAV: what you put in, what it is worth and how each is compounding."
        actions={
          <>
            <button
              type="button"
              className={styles.ghostButton}
              onClick={() => setImportOpen(true)}
            >
              <UploadFileOutlinedIcon fontSize="small" />
              <span>Import</span>
            </button>
            <AddButton href={PATHS.MUTUAL_FUNDS_NEW}>Add fund</AddButton>
          </>
        }
      >
        <div className={styles.page}>
          {error ? <ErrorBanner>{error}</ErrorBanner> : null}
          <DialogBanner message={notice} severity="warning" />
          {isLoading ? (
            <LoadingState label="Loading your funds" />
          ) : all.length === 0 ? (
            <EmptyState
              icon={<DonutSmallOutlinedIcon />}
              title="No mutual funds yet."
              message="Add a fund you invested in (a lump sum or a SIP), or import your holdings file."
              action={
                <AddButton href={PATHS.MUTUAL_FUNDS_NEW}>Add fund</AddButton>
              }
              testId="funds-empty"
            />
          ) : portfolio ? (
            <>
              <PortfolioHero
                summary={{
                  ...portfolio.summary,
                  quotesAsOf: portfolio.summary.navAsOf,
                }}
                asOfLabel="NAVs"
              />
              <section className={shared.panel}>
                <div className={shared.panelHead}>
                  <h2 className={shared.panelTitle}>Funds</h2>
                  <p className={shared.panelHint}>
                    {held.length} held
                    {redeemed > 0 ? ` · ${redeemed} fully redeemed` : ""}
                  </p>
                </div>
                <FundsTable funds={showRedeemed ? all : held} />
                {redeemed > 0 ? (
                  <button
                    type="button"
                    className={styles.linkButton}
                    onClick={() => setShowRedeemed((current) => !current)}
                  >
                    {showRedeemed
                      ? "Hide redeemed funds"
                      : `Show ${redeemed} redeemed fund${redeemed === 1 ? "" : "s"}`}
                  </button>
                ) : null}
              </section>
              {portfolio.summary.byCategory.length > 0 ? (
                <section className={shared.panel}>
                  <div className={shared.panelHead}>
                    <h2 className={shared.panelTitle}>By category</h2>
                    <p className={shared.panelHint}>Share of current value</p>
                  </div>
                  <CategoryBars
                    testId="funds-by-category"
                    slices={portfolio.summary.byCategory.map((slice) => ({
                      key: slice.category,
                      label: slice.category,
                      value: slice.currentValue,
                      weightPercent: slice.weightPercent,
                    }))}
                  />
                </section>
              ) : null}
              <p className={styles.footnote}>
                NAVs come from AMFI and are published once a business day. Units
                and NAV for a purchase are filled in from the NAV of its date
                unless you enter them. See{" "}
                <Link href={PATHS.PORTFOLIO}>portfolio and capital gains</Link>.
              </p>
            </>
          ) : null}
        </div>
      </WorkspacePage>
      <FundImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={(result) => {
          setImportOpen(false);
          setNotice(
            `Imported ${result.rows - result.unresolved.length} of ${result.rows} row${result.rows === 1 ? "" : "s"}: ${result.created} new fund${result.created === 1 ? "" : "s"}, ${result.updated} updated.${
              result.unresolved.length > 0
                ? ` Not matched to a fund: line${result.unresolved.length === 1 ? "" : "s"} ${result.unresolved.map((index) => index + 1).join(", ")} of the preview.`
                : ""
            }`,
          );
          void refetch();
        }}
      />
    </RequireAuth>
  );
};

export default MutualFundsPage;
