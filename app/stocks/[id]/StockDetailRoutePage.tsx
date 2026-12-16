"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import CallSplitOutlinedIcon from "@mui/icons-material/CallSplitOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import {
  ConfirmDialog,
  ErrorBanner,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";
import {
  Money,
  SignedMoney,
  SignedPercent,
  formatHoldingPeriod,
  formatShares,
} from "@/components/Stocks/Figures";
import EditHoldingDialog from "@/components/Stocks/EditHoldingDialog/EditHoldingDialog";
import SplitDialog from "@/components/Stocks/SplitDialog/SplitDialog";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly, formatTimestamp } from "@/helpers/dates";
import { formatPercent } from "@/helpers/money";
import { deleteStockHolding, getStockHolding } from "@/services/finance/stocks";
import { STOCK_REFRESH_MS } from "@/hooks/Finance/useStockPortfolio";
import { PATHS } from "@/constants/path";
import type { StockHolding } from "@/types/StockTypes";

import shared from "@/components/Stocks/Stocks.module.css";
import styles from "./StockDetailRoutePage.module.css";

type Stat = { label: string; value: React.ReactNode };

const StatList = ({ stats, testId }: { stats: Stat[]; testId?: string }) => (
  <dl className={styles.stats} data-testid={testId}>
    {stats.map((stat) => (
      <div key={stat.label} className={styles.stat}>
        <dt>{stat.label}</dt>
        <dd>{stat.value}</dd>
      </div>
    ))}
  </dl>
);

/** `/stocks/[id]`: one holding, its live quote, every purchase and the edit/split/delete actions. */
const StockDetailRoutePage = () => {
  const { authorisedRequest } = useAuth();
  const params = useParams();
  const router = useRouter();
  const id = String(params?.id ?? "");
  const [holding, setHolding] = useState<StockHolding | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<"edit" | "split" | "delete" | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await getStockHolding(authorisedRequest, id);
      setHolding(result.holding);
      setError(null);
    } catch (thrown) {
      setError(getAuthErrorCopy(thrown).banner);
    } finally {
      setLoading(false);
    }
  }, [authorisedRequest, id]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, STOCK_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [load]);

  const remove = async () => {
    setDeleting(true);
    try {
      await deleteStockHolding(authorisedRequest, id);
      router.push(PATHS.STOCKS);
    } catch (thrown) {
      setError(getAuthErrorCopy(thrown).banner);
      setDialog(null);
    } finally {
      setDeleting(false);
    }
  };

  const figures = holding?.figures;
  const quote = holding?.quote;

  return (
    <RequireAuth>
      <WorkspacePage
        title={holding ? holding.symbol : "Stock"}
        subtitle={
          holding
            ? `${holding.name ?? "Listed share"} · ${holding.exchange}`
            : "Loading the holding"
        }
        actions={
          holding ? (
            <>
              <Link href={PATHS.STOCKS} className={styles.action}>
                <ArrowBackRoundedIcon fontSize="small" /> All stocks
              </Link>
              <button
                type="button"
                className={styles.action}
                onClick={() => setDialog("edit")}
              >
                <EditOutlinedIcon fontSize="small" /> Edit purchases
              </button>
              <button
                type="button"
                className={styles.action}
                onClick={() => setDialog("split")}
              >
                <CallSplitOutlinedIcon fontSize="small" /> Split / bonus
              </button>
              <button
                type="button"
                className={`${styles.action} ${styles.danger}`}
                onClick={() => setDialog("delete")}
              >
                <DeleteOutlineOutlinedIcon fontSize="small" /> Delete
              </button>
            </>
          ) : null
        }
      >
        {error ? <ErrorBanner>{error}</ErrorBanner> : null}
        {loading ? <LoadingState label="Loading holding" /> : null}

        {holding && figures ? (
          <div className={shared.stack}>
            <div className={shared.grid2}>
              <section className={shared.panel}>
                <div className={shared.panelHead}>
                  <h2 className={shared.panelTitle}>Position</h2>
                  <p className={shared.panelHint}>
                    Held {formatHoldingPeriod(figures.daysHeld)}
                  </p>
                </div>
                <StatList
                  testId="stock-position"
                  stats={[
                    { label: "Shares", value: formatShares(figures.quantity) },
                    {
                      label: "Average price",
                      value: <Money paise={figures.averagePrice} />,
                    },
                    {
                      label: "Invested",
                      value: <Money paise={figures.invested} />,
                    },
                    {
                      label: "Current value",
                      value: <Money paise={figures.currentValue} />,
                    },
                    {
                      label: "P&L",
                      value: (
                        <>
                          <SignedMoney paise={figures.pnl} />{" "}
                          <SignedPercent value={figures.pnlPercent} />
                        </>
                      ),
                    },
                    {
                      label: "CAGR",
                      value:
                        figures.cagrPercent === null
                          ? "Under a year"
                          : formatPercent(figures.cagrPercent),
                    },
                  ]}
                />
              </section>

              <section className={shared.panel}>
                <div className={shared.panelHead}>
                  <h2 className={shared.panelTitle}>Today</h2>
                  <p className={shared.panelHint}>
                    {quote
                      ? `Updated ${formatTimestamp(quote.fetchedAt)}${quote.stale ? " · could not refresh" : ""}`
                      : "No market price available"}
                  </p>
                </div>
                <StatList
                  testId="stock-quote"
                  stats={[
                    {
                      label: "Last price",
                      value: <Money paise={figures.lastPrice} />,
                    },
                    {
                      label: "Day change",
                      value: (
                        <>
                          <SignedMoney paise={figures.dayChange} />{" "}
                          <SignedPercent value={figures.dayChangePercent} />
                        </>
                      ),
                    },
                    {
                      label: "Day P&L",
                      value: <SignedMoney paise={figures.totalDayChange} />,
                    },
                    {
                      label: "Day % of invested",
                      value: (
                        <SignedPercent
                          value={figures.dayChangeOnInvestmentPercent}
                        />
                      ),
                    },
                    {
                      label: "Previous close",
                      value: <Money paise={quote?.previousClose} />,
                    },
                    {
                      label: "Day range",
                      value:
                        quote?.dayLow != null && quote.dayHigh != null ? (
                          <>
                            <Money paise={quote.dayLow} /> –{" "}
                            <Money paise={quote.dayHigh} />
                          </>
                        ) : (
                          "-"
                        ),
                    },
                    {
                      label: "52-week range",
                      value:
                        quote?.yearLow != null && quote.yearHigh != null ? (
                          <>
                            <Money paise={quote.yearLow} /> –{" "}
                            <Money paise={quote.yearHigh} />
                          </>
                        ) : (
                          "-"
                        ),
                    },
                  ]}
                />
              </section>
            </div>

            <section className={shared.panel}>
              <div className={shared.panelHead}>
                <h2 className={shared.panelTitle}>Purchases</h2>
                <p className={shared.panelHint}>
                  {holding.lots.length} purchase
                  {holding.lots.length === 1 ? "" : "s"}
                </p>
              </div>
              <div className={styles.tableWrap}>
                <table className={styles.table} data-testid="stock-lots">
                  <thead>
                    <tr>
                      <th scope="col">Date</th>
                      <th scope="col" className={styles.numeric}>
                        Shares
                      </th>
                      <th scope="col" className={styles.numeric}>
                        Price
                      </th>
                      <th scope="col" className={styles.numeric}>
                        Invested
                      </th>
                      <th scope="col" className={styles.numeric}>
                        Current
                      </th>
                      <th scope="col" className={styles.numeric}>
                        P&amp;L
                      </th>
                      <th scope="col" className={styles.numeric}>
                        Held
                      </th>
                      <th scope="col" className={styles.numeric}>
                        CAGR
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {holding.lots.map((lot) => (
                      <tr key={lot.id}>
                        <td>
                          {formatDateOnly(lot.date)}
                          {lot.isIPO ? (
                            <span className={shared.exchangeTag}>IPO</span>
                          ) : null}
                          {lot.isGift ? (
                            <span className={shared.exchangeTag}>Gift</span>
                          ) : null}
                        </td>
                        <td className={styles.numeric}>
                          {formatShares(lot.quantity)}
                        </td>
                        <td className={styles.numeric}>
                          <Money paise={lot.price} />
                        </td>
                        <td className={styles.numeric}>
                          <Money paise={lot.figures.invested} />
                        </td>
                        <td className={styles.numeric}>
                          <Money paise={lot.figures.currentValue} />
                        </td>
                        <td className={styles.numeric}>
                          <SignedMoney paise={lot.figures.pnl} />{" "}
                          <SignedPercent value={lot.figures.pnlPercent} />
                        </td>
                        <td className={styles.numeric}>
                          {formatHoldingPeriod(lot.figures.daysHeld)}
                        </td>
                        <td className={styles.numeric}>
                          {lot.figures.cagrPercent === null
                            ? "-"
                            : formatPercent(lot.figures.cagrPercent)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {holding.notes ? (
                <p className={styles.notes}>{holding.notes}</p>
              ) : null}
            </section>
          </div>
        ) : null}
      </WorkspacePage>

      {holding && dialog === "edit" ? (
        <EditHoldingDialog
          holding={holding}
          open
          onClose={() => setDialog(null)}
          onSaved={(next) => {
            setHolding(next);
            setDialog(null);
          }}
        />
      ) : null}
      {holding && dialog === "split" ? (
        <SplitDialog
          holding={holding}
          open
          onClose={() => setDialog(null)}
          onSplit={(next) => {
            setHolding(next);
            setDialog(null);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={dialog === "delete"}
        title={`Delete ${holding?.symbol ?? "holding"}`}
        message="This holding and all its purchases will be removed from your portfolio."
        busy={deleting}
        onCancel={() => setDialog(null)}
        onConfirm={() => void remove()}
      />
    </RequireAuth>
  );
};

export default StockDetailRoutePage;
