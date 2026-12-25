"use client";

import PanelHead from "@/components/Common/PanelHead/PanelHead";
import FactGrid, { type Fact } from "@/components/Common/FactGrid/FactGrid";
import { useCallback, useState } from "react";
import {
  ActionButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@/components/Elements";
import Link from "next/link";
import DownloadIcon from "uireload/icons/Download";
import InsightsOutlinedIcon from "uireload/icons/InsightsOutlined";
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
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import type { AuthedRequest } from "@/services/finance/records";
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

const loadPortfolio = async (request: AuthedRequest) => {
  const [overview, gains] = await Promise.all([
    getPortfolioOverview(request),
    getCapitalGains(request),
  ]);
  return { overview, gains };
};

const RANGES = [
  { value: "6mo", label: "6M" },
  { value: "1y", label: "1Y" },
  { value: "3y", label: "3Y" },
  { value: "5y", label: "5Y" },
];

const term = (label: string, totals: TermTotals, hint?: string): Fact => ({
  label,
  value: <SignedMoney paise={totals.gain} />,
  note: `${formatPaise(totals.proceeds)} sold · cost ${formatPaise(totals.cost)}${hint ? ` · ${hint}` : ""}`,
});

const unrealised = (label: string, gain: TermGain): Fact => ({
  label,
  value: <SignedMoney paise={gain.gain} />,
  note: `${formatPaise(gain.currentValue)} now · cost ${formatPaise(gain.invested)}`,
});

const hasAny = (...totals: TermTotals[]) =>
  totals.some((term) => term.proceeds !== 0 || term.gain !== 0);

const GainsYear = ({ year }: { year: CapitalGainsYear }) => (
  <div className={styles.yearCard} data-testid={`gains-${year.fy}`}>
    <div className={styles.yearHead}>
      <h3 className={styles.yearTitle}>{year.label}</h3>
      <ActionButton
        size="sm"
        variant="outline"
        onClick={() =>
          downloadText(
            `capital-gains-${year.label.replace(/\s+/g, "-")}.csv`,
            gainsYearToCsv(year),
          )
        }
        startIcon={<DownloadIcon />}
      >
        <span>CSV</span>
      </ActionButton>
    </div>
    {hasAny(year.equity.shortTerm, year.equity.longTerm) ? (
      <FactGrid
        className={styles.terms}
        facts={[
          term(
            `Equity short term (${year.equity.tax.shortTermRatePercent}%)`,
            year.equity.shortTerm,
          ),
          term(
            `Equity long term (${year.equity.tax.longTermRatePercent}% above ${formatPaise(year.equity.tax.exemption)})`,
            year.equity.longTerm,
          ),
          {
            label: "Estimated equity tax",
            value: formatPaise(year.equity.tax.estimatedTax),
            testId: `gains-tax-${year.fy}`,
            note: `Taxable: ST ${formatPaise(year.equity.tax.taxableShortTerm)} · LT ${formatPaise(year.equity.tax.taxableLongTerm)}${year.equity.tax.setOff > 0 ? ` · ${formatPaise(year.equity.tax.setOff)} loss set off` : ""}`,
          },
        ]}
      />
    ) : null}
    {hasAny(year.other.shortTerm, year.other.longTerm) ? (
      <FactGrid
        className={styles.terms}
        facts={[
          term(
            "Debt/other funds, short term",
            year.other.shortTerm,
            "slab rate",
          ),
          term("Debt/other funds, long term", year.other.longTerm, "slab rate"),
        ]}
      />
    ) : null}
    <details className={styles.details}>
      <summary>
        {year.entries.length} matched sale{year.entries.length === 1 ? "" : "s"}
      </summary>
      <div className={tables.tableWrap}>
        <Table plain className={tables.table}>
          <TableHead>
            <TableRow>
              <TableCell as="th" scope="col">
                Holding
              </TableCell>
              <TableCell as="th" scope="col">
                Bought
              </TableCell>
              <TableCell as="th" scope="col">
                Sold
              </TableCell>
              <TableCell as="th" scope="col" className={tables.numeric}>
                Qty
              </TableCell>
              <TableCell as="th" scope="col" className={tables.numeric}>
                Cost
              </TableCell>
              <TableCell as="th" scope="col" className={tables.numeric}>
                Proceeds
              </TableCell>
              <TableCell as="th" scope="col" className={tables.numeric}>
                Gain
              </TableCell>
              <TableCell as="th" scope="col">
                Term
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {year.entries.map((entry, index) => (
              <TableRow
                key={`${entry.holdingId}-${entry.buyDate}-${entry.sellDate}-${index}`}
              >
                <TableCell>
                  <Link
                    href={`${entry.kind === "stock" ? PATHS.STOCKS : PATHS.MUTUAL_FUNDS}/${entry.holdingId}`}
                    className={shared.symbolLink}
                  >
                    {entry.kind === "stock"
                      ? entry.code
                      : (entry.name ?? entry.code)}
                  </Link>
                </TableCell>
                <TableCell>{formatDateOnly(entry.buyDate)}</TableCell>
                <TableCell>{formatDateOnly(entry.sellDate)}</TableCell>
                <TableCell className={tables.numeric}>
                  {entry.quantity}
                </TableCell>
                <TableCell className={tables.numeric}>
                  <Money paise={entry.cost} />
                </TableCell>
                <TableCell className={tables.numeric}>
                  <Money paise={entry.proceeds} />
                </TableCell>
                <TableCell className={tables.numeric}>
                  <SignedMoney paise={entry.gain} />
                </TableCell>
                <TableCell>{entry.longTerm ? "Long" : "Short"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </details>
  </div>
);

/**
 * `/portfolio`: stocks and mutual funds together. Allocation, growth against NIFTY 50, and
 * capital gains by financial year with an estimated tax.
 */
const PortfolioPage = () => {
  const [range, setRange] = useState<HistoryRange>("1y");
  const { data, error } = useCachedRequest<{
    overview: PortfolioOverview;
    gains: CapitalGainsReport;
  }>("portfolio.overview", loadPortfolio);
  const overview = data?.overview ?? null;
  const gains = data?.gains ?? null;

  const loadHistory = useCallback(
    (request: AuthedRequest) => getPortfolioHistory(request, range),
    [range],
  );
  const { data: history, isLoading: historyLoading } =
    useCachedRequest<PortfolioHistory>(
      `portfolio.history::${range}`,
      loadHistory,
    );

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
              icon={<InsightsOutlinedIcon size="1.5rem" />}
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
                <PanelHead
                  title="Overview"
                  hint={
                    overview.unpricedHoldings > 0
                      ? `${overview.unpricedHoldings} holding${overview.unpricedHoldings === 1 ? "" : "s"} without a price left out`
                      : "At live prices and the latest NAVs"
                  }
                />
                <FactGrid
                  size="lg"
                  facts={[
                    {
                      label: "Current value",
                      value: formatPaise(overview.currentValue),
                      testId: "portfolio-value",
                    },
                    {
                      label: "Invested",
                      value: formatPaise(overview.invested),
                    },
                    {
                      label: "Unrealised P&L",
                      value: (
                        <>
                          <SignedMoney paise={overview.pnl} />{" "}
                          <SignedPercent value={overview.pnlPercent} />
                        </>
                      ),
                    },
                    {
                      label: "XIRR",
                      value:
                        overview.xirrPercent === null ? (
                          "-"
                        ) : (
                          <SignedPercent value={overview.xirrPercent} />
                        ),
                    },
                  ]}
                />
              </section>

              <div className={shared.grid2}>
                <section className={shared.panel}>
                  <PanelHead
                    title="Allocation"
                    hint="By asset, share of current value"
                  />
                  <CategoryBars
                    label="Current value by asset"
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
                  <PanelHead
                    title="Largest holdings"
                    hint={<>Top {overview.byHolding.length}</>}
                  />
                  <CategoryBars
                    label="Largest holdings"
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
                <PanelHead title="Growth vs NIFTY 50">
                  <SegmentedTabs
                    options={RANGES}
                    value={range}
                    onChange={(next) => setRange(next as HistoryRange)}
                    align="start"
                    ariaLabel="History range"
                  />
                </PanelHead>
                {historyLoading ? (
                  <LoadingState label="Loading history" />
                ) : history && history.points.length > 1 ? (
                  <>
                    <ValueHistoryChart points={history.points} />
                    {comparison ? (
                      <FactGrid
                        size="lg"
                        testId="benchmark-compare"
                        facts={[
                          {
                            label: "Your gain on what is held",
                            value: <SignedMoney paise={comparison.portfolio} />,
                          },
                          {
                            label: "Same money in NIFTY 50",
                            value: <SignedMoney paise={comparison.benchmark} />,
                          },
                        ]}
                      />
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
              <PanelHead
                title="Capital gains"
                hint={
                  <>
                    {gains.currentYear.label}:{" "}
                    {formatPaise(gains.currentYear.exemptionLeft)} of the equity
                    LTCG exemption left
                  </>
                }
              />
              <h3 className={styles.yearTitle}>If you sold everything today</h3>
              <FactGrid
                className={styles.terms}
                facts={[
                  unrealised(
                    "Equity, short term",
                    gains.unrealised.equity.shortTerm,
                  ),
                  unrealised(
                    "Equity, long term",
                    gains.unrealised.equity.longTerm,
                  ),
                  unrealised(
                    "Debt/other, short term",
                    gains.unrealised.other.shortTerm,
                  ),
                  unrealised(
                    "Debt/other, long term",
                    gains.unrealised.other.longTerm,
                  ),
                ]}
              />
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
