"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import InsightsOutlinedIcon from "@mui/icons-material/InsightsOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";
import { Money, SignedMoney, SignedPercent } from "@/components/Stocks/Figures";
import CategoryBars from "@/components/MutualFunds/CategoryBars";
import ValueHistoryChart from "@/components/Portfolio/ValueHistoryChart";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly } from "@/helpers/dates";
import { downloadText } from "@/helpers/download";
import { formatPaise } from "@/helpers/money";
import { compareWithBenchmark, gainsYearToCsv } from "@/sdk/finance/portfolio";
import {
  getCapitalGains,
  getPortfolioHistory,
  getPortfolioOverview,
} from "@/services/finance/portfolio";
import { PATHS } from "@/constants/path";
import type {
  CapitalGainsReport,
  CapitalGainsYear,
  HistoryRange,
  PortfolioHistory,
  PortfolioOverview,
  TermGain,
  TermTotals,
} from "@/types/PortfolioTypes";

import shared from "@/components/Stocks/Stocks.module.css";
import stocksPage from "@/app/stocks/StocksPage.module.css";
import tables from "@/app/stocks/[id]/StockDetailRoutePage.module.css";
import styles from "@/components/Portfolio/Portfolio.module.css";

const RANGES = [
  { value: "6mo", label: "6M" },
  { value: "1y", label: "1Y" },
  { value: "3y", label: "3Y" },
  { value: "5y", label: "5Y" },
];

const Term = ({
  label,
  totals,
  hint,
}: {
  label: string;
  totals: TermTotals;
  hint?: string;
}) => (
  <div className={styles.term}>
    <dt>{label}</dt>
    <dd>
      <SignedMoney paise={totals.gain} />
      <small>
        {formatPaise(totals.proceeds)} sold · cost {formatPaise(totals.cost)}
        {hint ? ` · ${hint}` : ""}
      </small>
    </dd>
  </div>
);

const Unrealised = ({ label, gain }: { label: string; gain: TermGain }) => (
  <div className={styles.term}>
    <dt>{label}</dt>
    <dd>
      <SignedMoney paise={gain.gain} />
      <small>
        {formatPaise(gain.currentValue)} now · cost {formatPaise(gain.invested)}
      </small>
    </dd>
  </div>
);

const hasAny = (...totals: TermTotals[]) =>
  totals.some((term) => term.proceeds !== 0 || term.gain !== 0);

const GainsYear = ({ year }: { year: CapitalGainsYear }) => (
  <div className={styles.yearCard} data-testid={`gains-${year.fy}`}>
    <div className={styles.yearHead}>
      <h3 className={styles.yearTitle}>{year.label}</h3>
      <button
        type="button"
        className={stocksPage.ghostButton}
        onClick={() =>
          downloadText(
            `capital-gains-${year.label.replace(/\s+/g, "-")}.csv`,
            gainsYearToCsv(year),
          )
        }
      >
        <FileDownloadOutlinedIcon fontSize="small" />
        <span>CSV</span>
      </button>
    </div>
    {hasAny(year.equity.shortTerm, year.equity.longTerm) ? (
      <dl className={styles.termGrid}>
        <Term
          label={`Equity short term (${year.equity.tax.shortTermRatePercent}%)`}
          totals={year.equity.shortTerm}
        />
        <Term
          label={`Equity long term (${year.equity.tax.longTermRatePercent}% above ${formatPaise(year.equity.tax.exemption)})`}
          totals={year.equity.longTerm}
        />
        <div className={styles.term}>
          <dt>Estimated equity tax</dt>
          <dd data-testid={`gains-tax-${year.fy}`}>
            {formatPaise(year.equity.tax.estimatedTax)}
            <small>
              Taxable: ST {formatPaise(year.equity.tax.taxableShortTerm)} · LT{" "}
              {formatPaise(year.equity.tax.taxableLongTerm)}
              {year.equity.tax.setOff > 0
                ? ` · ${formatPaise(year.equity.tax.setOff)} loss set off`
                : ""}
            </small>
          </dd>
        </div>
      </dl>
    ) : null}
    {hasAny(year.other.shortTerm, year.other.longTerm) ? (
      <dl className={styles.termGrid}>
        <Term
          label="Debt/other funds, short term"
          totals={year.other.shortTerm}
          hint="slab rate"
        />
        <Term
          label="Debt/other funds, long term"
          totals={year.other.longTerm}
          hint="slab rate"
        />
      </dl>
    ) : null}
    <details className={styles.details}>
      <summary>
        {year.entries.length} matched sale{year.entries.length === 1 ? "" : "s"}
      </summary>
      <div className={tables.tableWrap}>
        <table className={tables.table}>
          <thead>
            <tr>
              <th scope="col">Holding</th>
              <th scope="col">Bought</th>
              <th scope="col">Sold</th>
              <th scope="col" className={tables.numeric}>
                Qty
              </th>
              <th scope="col" className={tables.numeric}>
                Cost
              </th>
              <th scope="col" className={tables.numeric}>
                Proceeds
              </th>
              <th scope="col" className={tables.numeric}>
                Gain
              </th>
              <th scope="col">Term</th>
            </tr>
          </thead>
          <tbody>
            {year.entries.map((entry, index) => (
              <tr
                key={`${entry.holdingId}-${entry.buyDate}-${entry.sellDate}-${index}`}
              >
                <td>
                  <Link
                    href={`${entry.kind === "stock" ? PATHS.STOCKS : PATHS.MUTUAL_FUNDS}/${entry.holdingId}`}
                    className={shared.symbolLink}
                  >
                    {entry.kind === "stock"
                      ? entry.code
                      : (entry.name ?? entry.code)}
                  </Link>
                </td>
                <td>{formatDateOnly(entry.buyDate)}</td>
                <td>{formatDateOnly(entry.sellDate)}</td>
                <td className={tables.numeric}>{entry.quantity}</td>
                <td className={tables.numeric}>
                  <Money paise={entry.cost} />
                </td>
                <td className={tables.numeric}>
                  <Money paise={entry.proceeds} />
                </td>
                <td className={tables.numeric}>
                  <SignedMoney paise={entry.gain} />
                </td>
                <td>{entry.longTerm ? "Long" : "Short"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  </div>
);

/**
 * `/portfolio`: stocks and mutual funds together. Allocation, growth against NIFTY 50, and
 * capital gains by financial year with an estimated tax.
 */
const PortfolioPage = () => {
  const { authorisedRequest } = useAuth();
  const [overview, setOverview] = useState<PortfolioOverview | null>(null);
  const [gains, setGains] = useState<CapitalGainsReport | null>(null);
  const [history, setHistory] = useState<PortfolioHistory | null>(null);
  const [range, setRange] = useState<HistoryRange>("1y");
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getPortfolioOverview(authorisedRequest),
      getCapitalGains(authorisedRequest),
    ])
      .then(([nextOverview, nextGains]) => {
        if (cancelled) return;
        setOverview(nextOverview);
        setGains(nextGains);
      })
      .catch((thrown: unknown) => {
        if (!cancelled) setError(getAuthErrorCopy(thrown).banner);
      });
    return () => {
      cancelled = true;
    };
  }, [authorisedRequest]);

  useEffect(() => {
    let cancelled = false;
    setHistoryLoading(true);
    getPortfolioHistory(authorisedRequest, range)
      .then((next) => {
        if (!cancelled) setHistory(next);
      })
      .catch(() => {
        if (!cancelled) setHistory(null);
      })
      .finally(() => {
        if (!cancelled) setHistoryLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authorisedRequest, range]);

  const comparison = history ? compareWithBenchmark(history.points) : null;
  const empty =
    overview !== null &&
    overview.byAsset.length === 0 &&
    (gains?.years.length ?? 0) === 0;

  return (
    <RequireAuth>
      <WorkspacePage
        title="Portfolio"
        subtitle="Your stocks and mutual funds together: where the money is, how it has grown and the capital gains to report."
      >
        <div className={stocksPage.page}>
          {error ? <ErrorBanner>{error}</ErrorBanner> : null}
          {!overview && !error ? (
            <LoadingState label="Loading your portfolio" />
          ) : null}
          {empty ? (
            <EmptyState
              icon={<InsightsOutlinedIcon />}
              title="Nothing to show yet."
              message={
                <>
                  Add <Link href={PATHS.STOCKS}>stocks</Link> or{" "}
                  <Link href={PATHS.MUTUAL_FUNDS}>mutual funds</Link> to see
                  allocation, growth and capital gains here.
                </>
              }
              testId="portfolio-empty"
            />
          ) : null}

          {overview && !empty ? (
            <>
              <section
                className={shared.panel}
                data-testid="portfolio-overview"
              >
                <div className={shared.panelHead}>
                  <h2 className={shared.panelTitle}>Overview</h2>
                  <p className={shared.panelHint}>
                    {overview.unpricedHoldings > 0
                      ? `${overview.unpricedHoldings} holding${overview.unpricedHoldings === 1 ? "" : "s"} without a price left out`
                      : "At live prices and the latest NAVs"}
                  </p>
                </div>
                <dl className={styles.compare}>
                  <div>
                    <dt>Current value</dt>
                    <dd data-testid="portfolio-value">
                      {formatPaise(overview.currentValue)}
                    </dd>
                  </div>
                  <div>
                    <dt>Invested</dt>
                    <dd>{formatPaise(overview.invested)}</dd>
                  </div>
                  <div>
                    <dt>Unrealised P&amp;L</dt>
                    <dd>
                      <SignedMoney paise={overview.pnl} />{" "}
                      <SignedPercent value={overview.pnlPercent} />
                    </dd>
                  </div>
                  <div>
                    <dt>XIRR</dt>
                    <dd>
                      {overview.xirrPercent === null ? (
                        "-"
                      ) : (
                        <SignedPercent value={overview.xirrPercent} />
                      )}
                    </dd>
                  </div>
                </dl>
              </section>

              <div className={shared.grid2}>
                <section className={shared.panel}>
                  <div className={shared.panelHead}>
                    <h2 className={shared.panelTitle}>Allocation</h2>
                    <p className={shared.panelHint}>
                      By asset, share of current value
                    </p>
                  </div>
                  <CategoryBars
                    testId="allocation-by-asset"
                    slices={overview.byAsset.map((slice) => ({
                      key: slice.key,
                      label: slice.label,
                      value: slice.currentValue,
                      weightPercent: slice.weightPercent,
                    }))}
                  />
                </section>
                <section className={shared.panel}>
                  <div className={shared.panelHead}>
                    <h2 className={shared.panelTitle}>Largest holdings</h2>
                    <p className={shared.panelHint}>
                      Top {overview.byHolding.length}
                    </p>
                  </div>
                  <CategoryBars
                    testId="allocation-by-holding"
                    slices={overview.byHolding.map((slice) => ({
                      key: slice.key,
                      label: slice.label,
                      value: slice.currentValue,
                      weightPercent: slice.weightPercent,
                    }))}
                  />
                </section>
              </div>

              <section className={shared.panel}>
                <div className={shared.panelHead}>
                  <h2 className={shared.panelTitle}>Growth vs NIFTY 50</h2>
                  <SegmentedTabs
                    options={RANGES}
                    value={range}
                    onChange={(next) => setRange(next as HistoryRange)}
                    align="start"
                    ariaLabel="History range"
                  />
                </div>
                {historyLoading ? (
                  <LoadingState label="Loading history" />
                ) : history && history.points.length > 1 ? (
                  <>
                    <ValueHistoryChart points={history.points} />
                    {comparison ? (
                      <dl
                        className={styles.compare}
                        data-testid="benchmark-compare"
                      >
                        <div>
                          <dt>Your gain on what is held</dt>
                          <dd>
                            <SignedMoney paise={comparison.portfolio} />
                          </dd>
                        </div>
                        <div>
                          <dt>Same money in NIFTY 50</dt>
                          <dd>
                            <SignedMoney paise={comparison.benchmark} />
                          </dd>
                        </div>
                      </dl>
                    ) : null}
                    <p className={styles.disclaimer}>
                      The benchmark buys NIFTY 50 with the portfolio&apos;s
                      value on the first day and with every later purchase, and
                      sells it with every sale.
                      {history.missing.length > 0
                        ? ` No price history for ${history.missing.join(", ")}; left out of the line.`
                        : ""}
                    </p>
                  </>
                ) : (
                  <p className={shared.muted}>
                    No price history for this range yet.
                  </p>
                )}
              </section>
            </>
          ) : null}

          {gains && !empty ? (
            <section className={shared.panel} data-testid="capital-gains">
              <div className={shared.panelHead}>
                <h2 className={shared.panelTitle}>Capital gains</h2>
                <p className={shared.panelHint}>
                  {gains.currentYear.label}:{" "}
                  {formatPaise(gains.currentYear.exemptionLeft)} of the equity
                  LTCG exemption left
                </p>
              </div>
              <h3 className={styles.yearTitle}>If you sold everything today</h3>
              <dl className={styles.termGrid}>
                <Unrealised
                  label="Equity, short term"
                  gain={gains.unrealised.equity.shortTerm}
                />
                <Unrealised
                  label="Equity, long term"
                  gain={gains.unrealised.equity.longTerm}
                />
                <Unrealised
                  label="Debt/other, short term"
                  gain={gains.unrealised.other.shortTerm}
                />
                <Unrealised
                  label="Debt/other, long term"
                  gain={gains.unrealised.other.longTerm}
                />
              </dl>
              {gains.years.length === 0 ? (
                <p className={shared.muted}>
                  No sales or redemptions recorded yet.
                </p>
              ) : (
                gains.years.map((year) => (
                  <GainsYear key={year.fy} year={year} />
                ))
              )}
              <p className={styles.disclaimer}>
                An estimate, not tax advice. Equity is long term after 12
                months; from FY 2024-25 short-term gains are taxed at 20% and
                long-term gains at 12.5% above ₹1.25 lakh (earlier 15% and 10%
                above ₹1 lakh), with short-term losses set off first. Cess,
                surcharge, grandfathering (pre-2018 purchases), STT and the
                exact 23 July 2024 change-over are not modelled. Debt and other
                funds are taxed at your slab rate.
              </p>
            </section>
          ) : null}
        </div>
      </WorkspacePage>
    </RequireAuth>
  );
};

export default PortfolioPage;
