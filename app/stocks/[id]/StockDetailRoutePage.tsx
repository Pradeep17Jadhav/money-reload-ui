"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useInterval } from "uireload";
import BanknotesOutlinedIcon from "uireload/icons/BanknotesOutlined";
import DeleteOutlinedIcon from "uireload/icons/DeleteOutlined";
import EditOutlinedIcon from "uireload/icons/EditOutlined";
import SplitIcon from "uireload/icons/Split";
import TagOutlinedIcon from "uireload/icons/TagOutlined";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import {
  ConfirmDialog,
  ErrorBanner,
  LoadingState,
  PageActions,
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
import TransactionDialog from "@/components/Stocks/TransactionDialog/TransactionDialog";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly, formatTimestamp } from "@/helpers/dates";
import { formatPercent } from "@/helpers/money";
import {
  addStockDividend,
  addStockSale,
  deleteStockDividend,
  deleteStockHolding,
  deleteStockSale,
  getStockHolding,
} from "@/services/finance/stocks";
import { STOCK_REFRESH_MS } from "@/hooks/Finance/useStockPortfolio";
import { PATHS } from "@/constants/path";
import type { StockHolding } from "@/types/StockTypes";

import shared from "@/components/Stocks/Stocks.module.css";
import compact from "@/components/Records/CompactRows/CompactRows.module.css";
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
  const [dialog, setDialog] = useState<
    "edit" | "split" | "delete" | "sell" | "dividend" | null
  >(null);
  const [removingEntry, setRemovingEntry] = useState<{
    kind: "sale" | "dividend";
    id: string;
    label: string;
  } | null>(null);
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
  }, [load]);

  useInterval(() => {
    if (document.visibilityState === "visible") void load();
  }, STOCK_REFRESH_MS);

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

  const removeEntry = async () => {
    if (!removingEntry) return;
    setDeleting(true);
    try {
      const result =
        removingEntry.kind === "sale"
          ? await deleteStockSale(authorisedRequest, id, removingEntry.id)
          : await deleteStockDividend(authorisedRequest, id, removingEntry.id);
      setHolding(result.holding);
      setError(null);
    } catch (thrown) {
      setError(getAuthErrorCopy(thrown).banner);
    } finally {
      setDeleting(false);
      setRemovingEntry(null);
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
            : loading
              ? "Loading the holding"
              : undefined
        }
        actions={
          holding ? (
            <PageActions
              back={{ href: PATHS.STOCKS, label: "All stocks" }}
              actions={[
                {
                  id: "edit",
                  label: "Edit purchases",
                  icon: <EditOutlinedIcon size="1.25rem" />,
                  onSelect: () => setDialog("edit"),
                  primary: true,
                },
                {
                  id: "sell",
                  label: "Record sale",
                  icon: <TagOutlinedIcon size="1.25rem" />,
                  onSelect: () => setDialog("sell"),
                  disabled: figures?.quantity === 0,
                  primary: true,
                },
                {
                  id: "dividend",
                  label: "Dividend",
                  icon: <BanknotesOutlinedIcon size="1.25rem" />,
                  onSelect: () => setDialog("dividend"),
                },
                {
                  id: "split",
                  label: "Split / bonus",
                  icon: <SplitIcon size="1.25rem" />,
                  onSelect: () => setDialog("split"),
                },
                {
                  id: "delete",
                  label: "Delete",
                  icon: <DeleteOutlinedIcon size="1.25rem" />,
                  onSelect: () => setDialog("delete"),
                  danger: true,
                },
              ]}
            />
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
                <h2 className={shared.panelTitle}>Returns</h2>
                <p className={shared.panelHint}>
                  Sales are matched to the oldest purchases first
                </p>
              </div>
              <StatList
                testId="stock-returns"
                stats={[
                  {
                    label: "Unrealised P&L",
                    value: <SignedMoney paise={figures.pnl} />,
                  },
                  {
                    label: "Realised P&L",
                    value: <SignedMoney paise={figures.realisedPnl} />,
                  },
                  {
                    label: "Dividends",
                    value: <Money paise={figures.dividends} />,
                  },
                  {
                    label: "Total return",
                    value: <SignedMoney paise={figures.totalReturn} />,
                  },
                  {
                    label: "XIRR",
                    value:
                      figures.xirrPercent === null ? (
                        "Needs a month of history"
                      ) : (
                        <SignedPercent value={figures.xirrPercent} />
                      ),
                  },
                  {
                    label: "Shares sold",
                    value: formatShares(figures.soldQuantity),
                  },
                ]}
              />
            </section>

            <section className={shared.panel}>
              <div className={shared.panelHead}>
                <h2 className={shared.panelTitle}>Purchases</h2>
                <p className={shared.panelHint}>
                  {holding.lots.length} purchase
                  {holding.lots.length === 1 ? "" : "s"}
                </p>
              </div>
              <div className={styles.tableWrap}>
                <table
                  className={`${styles.table} ${compact.stacked}`}
                  data-testid="stock-lots"
                >
                  <thead>
                    <tr>
                      <th scope="col">Date</th>
                      <th scope="col" className={styles.numeric}>
                        Shares
                      </th>
                      <th scope="col" className={styles.numeric}>
                        Still held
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
                        <td data-label="Date">
                          {formatDateOnly(lot.date)}
                          {lot.isIPO ? (
                            <span className={shared.exchangeTag}>IPO</span>
                          ) : null}
                          {lot.isGift ? (
                            <span className={shared.exchangeTag}>Gift</span>
                          ) : null}
                        </td>
                        <td data-label="Shares" className={styles.numeric}>
                          {formatShares(lot.quantity)}
                        </td>
                        <td data-label="Still held" className={styles.numeric}>
                          {formatShares(lot.openQuantity)}
                        </td>
                        <td data-label="Price" className={styles.numeric}>
                          <Money paise={lot.price} />
                        </td>
                        <td data-label="Invested" className={styles.numeric}>
                          <Money paise={lot.figures.invested} />
                        </td>
                        <td data-label="Current" className={styles.numeric}>
                          <Money paise={lot.figures.currentValue} />
                        </td>
                        <td data-label="P&amp;L" className={styles.numeric}>
                          <SignedMoney paise={lot.figures.pnl} />{" "}
                          <SignedPercent value={lot.figures.pnlPercent} />
                        </td>
                        <td data-label="Held" className={styles.numeric}>
                          {formatHoldingPeriod(lot.figures.daysHeld)}
                        </td>
                        <td data-label="CAGR" className={styles.numeric}>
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

            {holding.sales.length > 0 ? (
              <section className={shared.panel}>
                <div className={shared.panelHead}>
                  <h2 className={shared.panelTitle}>Sales</h2>
                  <p className={shared.panelHint}>
                    Long term = held over 12 months
                  </p>
                </div>
                <div className={styles.tableWrap}>
                  <table
                    className={`${styles.table} ${compact.stacked}`}
                    data-testid="stock-sales"
                  >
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
                          Charges
                        </th>
                        <th scope="col" className={styles.numeric}>
                          Proceeds
                        </th>
                        <th scope="col" className={styles.numeric}>
                          Cost
                        </th>
                        <th scope="col" className={styles.numeric}>
                          Realised
                        </th>
                        <th scope="col" className={styles.numeric}>
                          Long term
                        </th>
                        <th scope="col" aria-label="Actions" />
                      </tr>
                    </thead>
                    <tbody>
                      {holding.sales.map((sale) => (
                        <tr key={sale.id}>
                          <td data-label="Date">{formatDateOnly(sale.date)}</td>
                          <td data-label="Shares" className={styles.numeric}>
                            {formatShares(sale.quantity)}
                          </td>
                          <td data-label="Price" className={styles.numeric}>
                            <Money paise={sale.price} />
                          </td>
                          <td data-label="Charges" className={styles.numeric}>
                            <Money paise={sale.charges} />
                          </td>
                          <td data-label="Proceeds" className={styles.numeric}>
                            <Money paise={sale.amount} />
                          </td>
                          <td data-label="Cost" className={styles.numeric}>
                            <Money paise={sale.cost} />
                          </td>
                          <td data-label="Realised" className={styles.numeric}>
                            <SignedMoney paise={sale.realisedPnl} />
                          </td>
                          <td data-label="Long term" className={styles.numeric}>
                            {formatShares(sale.longTermQuantity)}
                          </td>
                          <td data-actions className={styles.numeric}>
                            <button
                              type="button"
                              className={`${styles.action} ${styles.danger}`}
                              aria-label={`Delete sale on ${formatDateOnly(sale.date)}`}
                              onClick={() =>
                                setRemovingEntry({
                                  kind: "sale",
                                  id: sale.id,
                                  label: `the sale of ${formatShares(sale.quantity)} on ${formatDateOnly(sale.date)}`,
                                })
                              }
                            >
                              <DeleteOutlinedIcon size="1.25rem" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : null}

            {holding.dividends.length > 0 ? (
              <section className={shared.panel}>
                <div className={shared.panelHead}>
                  <h2 className={shared.panelTitle}>Dividends</h2>
                  <p className={shared.panelHint}>
                    <Money paise={figures.dividends} /> received
                  </p>
                </div>
                <div className={styles.tableWrap}>
                  <table
                    className={`${styles.table} ${compact.stacked}`}
                    data-testid="stock-dividends"
                  >
                    <thead>
                      <tr>
                        <th scope="col">Date</th>
                        <th scope="col" className={styles.numeric}>
                          Amount
                        </th>
                        <th scope="col" aria-label="Actions" />
                      </tr>
                    </thead>
                    <tbody>
                      {holding.dividends.map((dividend) => (
                        <tr key={dividend.id}>
                          <td data-label="Date">
                            {formatDateOnly(dividend.date)}
                          </td>
                          <td data-label="Amount" className={styles.numeric}>
                            <Money paise={dividend.amount} />
                          </td>
                          <td data-actions className={styles.numeric}>
                            <button
                              type="button"
                              className={`${styles.action} ${styles.danger}`}
                              aria-label={`Delete dividend on ${formatDateOnly(dividend.date)}`}
                              onClick={() =>
                                setRemovingEntry({
                                  kind: "dividend",
                                  id: dividend.id,
                                  label: `the dividend on ${formatDateOnly(dividend.date)}`,
                                })
                              }
                            >
                              <DeleteOutlinedIcon size="1.25rem" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : null}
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
      {holding && dialog === "sell" ? (
        <TransactionDialog
          open
          testId="stock-sale-dialog"
          title={`Sell ${holding.symbol}`}
          intro={`You hold ${formatShares(holding.figures.quantity)}. The oldest purchases are sold first.`}
          submitLabel="Record sale"
          fields={[
            { name: "date", label: "Sale date", kind: "date" },
            {
              name: "quantity",
              label: "Shares sold",
              kind: "count",
              max: holding.figures.quantity,
            },
            { name: "price", label: "Price per share (₹)", kind: "money" },
            {
              name: "charges",
              label: "Brokerage and charges (₹)",
              kind: "money",
              allowZero: true,
              optional: true,
            },
          ]}
          onClose={() => setDialog(null)}
          onSubmit={async (values) => {
            const result = await addStockSale(authorisedRequest, id, {
              date: String(values.date),
              quantity: Number(values.quantity),
              price: Number(values.price),
              ...(values.charges === undefined
                ? {}
                : { charges: Number(values.charges) }),
            });
            setHolding(result.holding);
            setDialog(null);
          }}
        />
      ) : null}
      {holding && dialog === "dividend" ? (
        <TransactionDialog
          open
          testId="stock-dividend-dialog"
          title={`Dividend from ${holding.symbol}`}
          intro="The total credited to your bank, after any tax deducted."
          submitLabel="Add dividend"
          fields={[
            { name: "date", label: "Credited on", kind: "date" },
            { name: "amount", label: "Amount (₹)", kind: "money" },
          ]}
          onClose={() => setDialog(null)}
          onSubmit={async (values) => {
            const result = await addStockDividend(authorisedRequest, id, {
              date: String(values.date),
              amount: Number(values.amount),
            });
            setHolding(result.holding);
            setDialog(null);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={removingEntry !== null}
        title="Delete entry"
        message={`Delete ${removingEntry?.label ?? "this entry"}? Totals are recalculated.`}
        busy={deleting}
        onCancel={() => setRemovingEntry(null)}
        onConfirm={() => void removeEntry()}
      />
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
