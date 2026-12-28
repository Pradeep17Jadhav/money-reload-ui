"use client";

import PanelHead from "@/components/Common/PanelHead/PanelHead";
import FactGrid from "@/components/Common/FactGrid/FactGrid";
import { useCallback, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import BanknotesOutlinedIcon from "uireload/icons/BanknotesOutlined";
import CartAddOutlinedIcon from "uireload/icons/CartAddOutlined";
import DeleteOutlinedIcon from "uireload/icons/DeleteOutlined";
import SyncIcon from "uireload/icons/Sync";
import TagOutlinedIcon from "uireload/icons/TagOutlined";
import {
  IconButton,
  SelectField,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@/components/Elements";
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
} from "@/components/Stocks/Figures";
import TransactionDialog from "@/components/Stocks/TransactionDialog/TransactionDialog";
import type { TransactionValues } from "@/components/Stocks/TransactionDialog/TransactionDialog";
import DueSettingsDialog from "@/components/Dues/DueSettingsDialog";
import { DueSettingsNotice } from "@/components/Dues/DueSettingsSection";
import { useDueSettings } from "@/hooks/Finance/useDueSettings";
import CalendarMonthOutlinedIcon from "uireload/icons/CalendarMonthOutlined";
import { useAuth } from "@/contexts/authContext";
import { forgetCached } from "@/helpers/localCache";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import type { AuthedRequest } from "@/services/finance/records";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly, formatTimestamp } from "@/helpers/dates";
import { formatPercent } from "@/helpers/money";
import { formatNav, formatUnits } from "@/sdk/finance/mutualFunds";
import {
  addFundDividend,
  addFundPurchase,
  addRedemption,
  addSip,
  deleteFundDividend,
  deleteFundHolding,
  deleteRedemption,
  getFundHolding,
  refreshFundPrices,
  updateFundHolding,
} from "@/services/finance/mutualFunds";
import PriceRefresh from "@/components/Prices/PriceRefresh/PriceRefresh";
import type { PriceStatus } from "@/types/PriceTypes";
import { PATHS } from "@/constants/path";
import type { FundHolding, FundTaxClass } from "@/types/MutualFundTypes";

/** The fund as the server returns it, with how old its stored NAV is. */
type FundView = { holding: FundHolding; prices: PriceStatus };

import shared from "@/components/Stocks/Stocks.module.css";
import compact from "@/components/Records/CompactRows/CompactRows.module.css";
import styles from "@/app/stocks/[id]/StockDetailRoutePage.module.css";

type Stat = { label: string; value: React.ReactNode };

const StatList = ({ stats, testId }: { stats: Stat[]; testId?: string }) => (
  <FactGrid facts={stats} testId={testId} />
);

type DialogKind = "buy" | "sip" | "dues" | "redeem" | "dividend" | "delete" | null;
type Removal = {
  kind: "purchase" | "redemption" | "dividend";
  id: string;
  label: string;
};

/** `/mutual-funds/[id]`: one fund, its purchases, SIP instalments, redemptions and payouts. */
const FundDetailRoutePage = () => {
  const { authorisedRequest } = useAuth();
  const params = useParams();
  const router = useRouter();
  const id = String(params?.id ?? "");
  const load = useCallback(
    (request: AuthedRequest) => getFundHolding(request, id),
    [id],
  );
  const {
    data: view,
    setData: setView,
    isLoading: loading,
    error,
    setError,
    refetch,
  } = useCachedRequest<FundView>(`funds.holding::${id}`, load);
  const fund = view?.holding ?? null;
  const prices = view?.prices;
  const setFund = useCallback(
    (next: FundHolding) => {
      if (view) setView({ holding: next, prices: view.prices });
    },
    [view, setView],
  );
  const refreshPrices = async () => {
    await refreshFundPrices(authorisedRequest);
    refetch();
  };
  const dues = useDueSettings("fund_sip");
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [removing, setRemoving] = useState<Removal | null>(null);
  const [busy, setBusy] = useState(false);

  const done = (next: FundHolding) => {
    setFund(next);
    setDialog(null);
    setError(null);
  };

  const removeFund = async () => {
    setBusy(true);
    try {
      await deleteFundHolding(authorisedRequest, id);
      forgetCached("funds.portfolio.v2");
      router.push(PATHS.MUTUAL_FUNDS);
    } catch (thrown) {
      setError(getAuthErrorCopy(thrown).banner);
      setDialog(null);
      setBusy(false);
    }
  };

  const removeEntry = async () => {
    if (!removing || !fund) return;
    setBusy(true);
    try {
      let result: { holding: FundHolding };
      if (removing.kind === "redemption") {
        result = await deleteRedemption(authorisedRequest, id, removing.id);
      } else if (removing.kind === "dividend") {
        result = await deleteFundDividend(authorisedRequest, id, removing.id);
      } else {
        result = await updateFundHolding(authorisedRequest, id, {
          purchases: fund.purchases
            .filter((purchase) => purchase.id !== removing.id)
            .map((purchase) => ({
              id: purchase.id,
              date: purchase.date,
              amount: purchase.amount,
              units: purchase.units,
              nav: purchase.nav,
              isSip: purchase.isSip,
            })),
        });
      }
      done(result.holding);
    } catch (thrown) {
      setError(getAuthErrorCopy(thrown).banner);
    } finally {
      setBusy(false);
      setRemoving(null);
    }
  };

  const setTaxClass = async (value: string) => {
    try {
      const result = await updateFundHolding(authorisedRequest, id, {
        taxClass: value === "auto" ? null : (value as FundTaxClass),
      });
      done(result.holding);
    } catch (thrown) {
      setError(getAuthErrorCopy(thrown).banner);
    }
  };

  const figures = fund?.figures;
  const optional = (values: TransactionValues, name: string) =>
    values[name] === undefined ? {} : { [name]: values[name] };

  return (
    <RequireAuth>
      <WorkspacePage
        title={fund ? fund.name : "Mutual fund"}
        subtitle={
          fund
            ? [fund.amc, fund.category, `Scheme ${fund.schemeCode}`]
                .filter(Boolean)
                .join(" · ")
            : loading
              ? "Loading the fund"
              : undefined
        }
        actions={
          fund ? (
            <PageActions
              back={{ href: PATHS.MUTUAL_FUNDS, label: "All funds" }}
              actions={[
                {
                  id: "buy",
                  label: "Purchase",
                  icon: <CartAddOutlinedIcon size="1.25rem" />,
                  onSelect: () => setDialog("buy"),
                  primary: true,
                },
                {
                  id: "sip",
                  label: "SIP",
                  icon: <SyncIcon size="1.25rem" />,
                  onSelect: () => setDialog("sip"),
                  primary: true,
                },
                ...(fund.purchases.some((purchase) => purchase.isSip)
                  ? [
                      {
                        id: "dues",
                        label: "SIP alerts",
                        icon: <CalendarMonthOutlinedIcon size="1.25rem" />,
                        onSelect: () => setDialog("dues"),
                      },
                    ]
                  : []),
                {
                  id: "redeem",
                  label: "Redeem",
                  icon: <TagOutlinedIcon size="1.25rem" />,
                  onSelect: () => setDialog("redeem"),
                  disabled: figures?.units === 0,
                },
                {
                  id: "dividend",
                  label: "Payout",
                  icon: <BanknotesOutlinedIcon size="1.25rem" />,
                  onSelect: () => setDialog("dividend"),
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
        {loading ? <LoadingState label="Loading fund" /> : null}

        {fund && figures ? (
          <div className={shared.stack}>
            <div className={shared.grid2}>
              <section className={shared.panel}>
                <PanelHead
                  title="Position"
                  hint={<>Held {formatHoldingPeriod(figures.daysHeld)}</>}
                />
                <StatList
                  testId="fund-position"
                  stats={[
                    { label: "Units", value: formatUnits(figures.units) },
                    {
                      label: "Average NAV",
                      value: formatNav(figures.averageNav),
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
                      label: "Unrealised P&L",
                      value: (
                        <>
                          <SignedMoney paise={figures.pnl} />{" "}
                          <SignedPercent value={figures.pnlPercent} />
                        </>
                      ),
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
                <PanelHead
                  title="NAV and returns"
                  hint={
                    fund.nav
                      ? `NAV of ${formatDateOnly(fund.nav.navDate)} · checked ${formatTimestamp(fund.nav.fetchedAt)}`
                      : "No NAV available"
                  }
                />
                <PriceRefresh
                  status={prices}
                  onRefresh={refreshPrices}
                  testId="fund-price-refresh"
                />
                <StatList
                  testId="fund-returns"
                  stats={[
                    { label: "NAV", value: formatNav(figures.nav) },
                    {
                      label: "Day change",
                      value: (
                        <>
                          <SignedMoney paise={figures.totalDayChange} />{" "}
                          <SignedPercent value={figures.dayChangePercent} />
                        </>
                      ),
                    },
                    {
                      label: "Realised P&L",
                      value: <SignedMoney paise={figures.realisedPnl} />,
                    },
                    {
                      label: "Payouts (IDCW)",
                      value: <Money paise={figures.dividends} />,
                    },
                    {
                      label: "Total return",
                      value: <SignedMoney paise={figures.totalReturn} />,
                    },
                    {
                      label: "Units redeemed",
                      value: formatUnits(figures.redeemedUnits),
                    },
                    {
                      label: "Taxed as",
                      value: (
                        <SelectField
                          aria-label="Taxed as"
                          value={fund.taxClassOverride ?? "auto"}
                          onValueChange={(value) => void setTaxClass(value)}
                          data-testid="fund-tax-class"
                          options={[
                            {
                              value: "auto",
                              label: `Auto (${fund.taxClass === "equity" ? "equity" : "debt/other"})`,
                            },
                            { value: "equity", label: "Equity (12.5% / 20%)" },
                            { value: "other", label: "Debt/other (slab rate)" },
                          ]}
                        />
                      ),
                    },
                  ]}
                />
              </section>
            </div>

            <section className={shared.panel}>
              <PanelHead
                title="Purchases"
                hint={
                  <>
                    {fund.purchases.length} purchase
                    {fund.purchases.length === 1 ? "" : "s"}
                    {fund.purchases.some((purchase) => purchase.isSip)
                      ? ` · ${fund.purchases.filter((purchase) => purchase.isSip).length} SIP instalments`
                      : ""}
                  </>
                }
              />
              <div className={styles.tableWrap}>
                <Table
                  plain
                  className={`${styles.table} ${compact.stacked}`}
                  data-testid="fund-purchases"
                >
                  <TableHead>
                    <TableRow>
                      <TableCell as="th" scope="col">
                        Date
                      </TableCell>
                      <TableCell as="th" scope="col" className={styles.numeric}>
                        Amount
                      </TableCell>
                      <TableCell as="th" scope="col" className={styles.numeric}>
                        NAV
                      </TableCell>
                      <TableCell as="th" scope="col" className={styles.numeric}>
                        Units
                      </TableCell>
                      <TableCell as="th" scope="col" className={styles.numeric}>
                        Still held
                      </TableCell>
                      <TableCell as="th" scope="col" className={styles.numeric}>
                        Current
                      </TableCell>
                      <TableCell as="th" scope="col" className={styles.numeric}>
                        P&amp;L
                      </TableCell>
                      <TableCell as="th" scope="col" aria-label="Actions" />
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {[...fund.purchases].reverse().map((purchase) => (
                      <TableRow key={purchase.id}>
                        <TableCell data-label="Date">
                          {formatDateOnly(purchase.date)}
                          {purchase.isSip ? (
                            <span className={shared.exchangeTag}>SIP</span>
                          ) : null}
                        </TableCell>
                        <TableCell
                          data-label="Amount"
                          className={styles.numeric}
                        >
                          <Money paise={purchase.amount} />
                        </TableCell>
                        <TableCell data-label="NAV" className={styles.numeric}>
                          {formatNav(purchase.nav)}
                        </TableCell>
                        <TableCell
                          data-label="Units"
                          className={styles.numeric}
                        >
                          {formatUnits(purchase.units)}
                        </TableCell>
                        <TableCell
                          data-label="Still held"
                          className={styles.numeric}
                        >
                          {formatUnits(purchase.openUnits)}
                        </TableCell>
                        <TableCell
                          data-label="Current"
                          className={styles.numeric}
                        >
                          <Money paise={purchase.currentValue} />
                        </TableCell>
                        <TableCell
                          data-label="P&amp;L"
                          className={styles.numeric}
                        >
                          <SignedMoney paise={purchase.pnl} />
                        </TableCell>
                        <TableCell data-actions className={styles.numeric}>
                          {fund.purchases.length > 1 ? (
                            <IconButton
                              size="sm"
                              aria-label={`Delete purchase on ${formatDateOnly(purchase.date)}`}
                              onClick={() =>
                                setRemoving({
                                  kind: "purchase",
                                  id: purchase.id,
                                  label: `the purchase on ${formatDateOnly(purchase.date)}`,
                                })
                              }
                            >
                              <DeleteOutlinedIcon size="1.25rem" />
                            </IconButton>
                          ) : null}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </section>

            {fund.redemptions.length > 0 ? (
              <section className={shared.panel}>
                <PanelHead
                  title="Redemptions"
                  hint="Oldest units are redeemed first"
                />
                <div className={styles.tableWrap}>
                  <Table
                    plain
                    className={`${styles.table} ${compact.stacked}`}
                    data-testid="fund-redemptions"
                  >
                    <TableHead>
                      <TableRow>
                        <TableCell as="th" scope="col">
                          Date
                        </TableCell>
                        <TableCell
                          as="th"
                          scope="col"
                          className={styles.numeric}
                        >
                          Units
                        </TableCell>
                        <TableCell
                          as="th"
                          scope="col"
                          className={styles.numeric}
                        >
                          NAV
                        </TableCell>
                        <TableCell
                          as="th"
                          scope="col"
                          className={styles.numeric}
                        >
                          Proceeds
                        </TableCell>
                        <TableCell
                          as="th"
                          scope="col"
                          className={styles.numeric}
                        >
                          Cost
                        </TableCell>
                        <TableCell
                          as="th"
                          scope="col"
                          className={styles.numeric}
                        >
                          Realised
                        </TableCell>
                        <TableCell
                          as="th"
                          scope="col"
                          className={styles.numeric}
                        >
                          Long-term units
                        </TableCell>
                        <TableCell as="th" scope="col" aria-label="Actions" />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {fund.redemptions.map((redemption) => (
                        <TableRow key={redemption.id}>
                          <TableCell data-label="Date">
                            {formatDateOnly(redemption.date)}
                          </TableCell>
                          <TableCell
                            data-label="Units"
                            className={styles.numeric}
                          >
                            {formatUnits(redemption.units)}
                          </TableCell>
                          <TableCell
                            data-label="NAV"
                            className={styles.numeric}
                          >
                            {formatNav(redemption.nav)}
                          </TableCell>
                          <TableCell
                            data-label="Proceeds"
                            className={styles.numeric}
                          >
                            <Money paise={redemption.amount} />
                          </TableCell>
                          <TableCell
                            data-label="Cost"
                            className={styles.numeric}
                          >
                            <Money paise={redemption.cost} />
                          </TableCell>
                          <TableCell
                            data-label="Realised"
                            className={styles.numeric}
                          >
                            <SignedMoney paise={redemption.realisedPnl} />
                          </TableCell>
                          <TableCell
                            data-label="Long-term units"
                            className={styles.numeric}
                          >
                            {formatUnits(redemption.longTermUnits)}
                          </TableCell>
                          <TableCell data-actions className={styles.numeric}>
                            <IconButton
                              size="sm"
                              aria-label={`Delete redemption on ${formatDateOnly(redemption.date)}`}
                              onClick={() =>
                                setRemoving({
                                  kind: "redemption",
                                  id: redemption.id,
                                  label: `the redemption on ${formatDateOnly(redemption.date)}`,
                                })
                              }
                            >
                              <DeleteOutlinedIcon size="1.25rem" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </section>
            ) : null}

            {fund.dividends.length > 0 ? (
              <section className={shared.panel}>
                <PanelHead title="Payouts" hint="IDCW credited to your bank" />
                <div className={styles.tableWrap}>
                  <Table
                    plain
                    className={`${styles.table} ${compact.stacked}`}
                    data-testid="fund-dividends"
                  >
                    <TableHead>
                      <TableRow>
                        <TableCell as="th" scope="col">
                          Date
                        </TableCell>
                        <TableCell
                          as="th"
                          scope="col"
                          className={styles.numeric}
                        >
                          Amount
                        </TableCell>
                        <TableCell as="th" scope="col" aria-label="Actions" />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {fund.dividends.map((dividend) => (
                        <TableRow key={dividend.id}>
                          <TableCell data-label="Date">
                            {formatDateOnly(dividend.date)}
                          </TableCell>
                          <TableCell
                            data-label="Amount"
                            className={styles.numeric}
                          >
                            <Money paise={dividend.amount} />
                          </TableCell>
                          <TableCell data-actions className={styles.numeric}>
                            <IconButton
                              size="sm"
                              aria-label={`Delete payout on ${formatDateOnly(dividend.date)}`}
                              onClick={() =>
                                setRemoving({
                                  kind: "dividend",
                                  id: dividend.id,
                                  label: `the payout on ${formatDateOnly(dividend.date)}`,
                                })
                              }
                            >
                              <DeleteOutlinedIcon size="1.25rem" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </section>
            ) : null}
          </div>
        ) : null}
      </WorkspacePage>

      {fund && dialog === "buy" ? (
        <TransactionDialog
          open
          name={fund.name ?? undefined}
          testId="fund-buy-dialog"
          title="Add a purchase"
          intro="Units are worked out from the NAV of the date unless you enter them."
          submitLabel="Add purchase"
          fields={[
            { name: "date", label: "Purchase date", kind: "date" },
            { name: "amount", label: "Amount (₹)", kind: "money" },
            {
              name: "units",
              label: "Units allotted",
              kind: "units",
              optional: true,
            },
          ]}
          onClose={() => setDialog(null)}
          onSubmit={async (values) => {
            const result = await addFundPurchase(authorisedRequest, {
              schemeCode: fund.schemeCode,
              purchases: [
                {
                  date: String(values.date),
                  amount: Number(values.amount),
                  ...optional(values, "units"),
                },
              ],
            });
            done(result.holding);
          }}
        />
      ) : null}
      {fund && dialog === "sip" ? (
        <TransactionDialog
          open
          name={fund.name ?? undefined}
          testId="fund-sip-dialog"
          title="Add SIP instalments"
          intro="Every monthly instalment from the first date up to today (or the last date) is added at the NAV of its day."
          submitLabel="Add instalments"
          fields={[
            { name: "amount", label: "Monthly instalment (₹)", kind: "money" },
            { name: "startDate", label: "First instalment", kind: "date" },
            {
              name: "dayOfMonth",
              label: "Day of month",
              kind: "count",
              min: 1,
              max: 28,
              optional: true,
            },
            {
              name: "endDate",
              label: "Last instalment",
              kind: "date",
              optional: true,
            },
          ]}
          onClose={() => setDialog(null)}
          onSubmit={async (values) => {
            const result = await addSip(authorisedRequest, id, {
              amount: Number(values.amount),
              startDate: String(values.startDate),
              ...optional(values, "dayOfMonth"),
              ...optional(values, "endDate"),
            });
            done(result.holding);
          }}
        />
      ) : null}
      <DueSettingsNotice form={dues} />
      {fund && dialog === "dues" ? (
        <DueSettingsDialog
          title="SIP category, colour and alerts"
          form={dues}
          sourceId={id}
          onClose={() => setDialog(null)}
        />
      ) : null}
      {fund && dialog === "redeem" ? (
        <TransactionDialog
          open
          name={fund.name ?? undefined}
          testId="fund-redeem-dialog"
          title="Redeem units"
          intro={`You hold ${formatUnits(fund.figures.units)} units. The oldest units are redeemed first.`}
          submitLabel="Record redemption"
          fields={[
            { name: "date", label: "Redemption date", kind: "date" },
            { name: "units", label: "Units redeemed", kind: "units" },
            {
              name: "amount",
              label: "Amount received (₹)",
              kind: "money",
              optional: true,
              helper: "Left empty, units × the NAV of the date",
            },
          ]}
          onClose={() => setDialog(null)}
          onSubmit={async (values) => {
            const result = await addRedemption(authorisedRequest, id, {
              date: String(values.date),
              units: Number(values.units),
              ...optional(values, "amount"),
            });
            done(result.holding);
          }}
        />
      ) : null}
      {fund && dialog === "dividend" ? (
        <TransactionDialog
          open
          name={fund.name ?? undefined}
          testId="fund-dividend-dialog"
          title="Add a payout"
          intro="An IDCW (dividend) credited to your bank. Reinvested payouts are purchases instead."
          submitLabel="Add payout"
          fields={[
            { name: "date", label: "Credited on", kind: "date" },
            { name: "amount", label: "Amount (₹)", kind: "money" },
          ]}
          onClose={() => setDialog(null)}
          onSubmit={async (values) => {
            const result = await addFundDividend(authorisedRequest, id, {
              date: String(values.date),
              amount: Number(values.amount),
            });
            done(result.holding);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={removing !== null}
        title="Delete entry"
        message={`Delete ${removing?.label ?? "this entry"}? Totals are recalculated.`}
        busy={busy}
        onCancel={() => setRemoving(null)}
        onConfirm={() => void removeEntry()}
      />
      <ConfirmDialog
        open={dialog === "delete"}
        title={`Delete ${fund?.name ?? "fund"}`}
        message="This fund and all its purchases, redemptions and payouts will be removed."
        busy={busy}
        onCancel={() => setDialog(null)}
        onConfirm={() => void removeFund()}
      />
    </RequireAuth>
  );
};

export default FundDetailRoutePage;
