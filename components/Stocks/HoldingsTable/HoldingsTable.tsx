"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import classnames from "classnames";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import ArrowDownwardRoundedIcon from "@mui/icons-material/ArrowDownwardRounded";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import {
  Money,
  SignedMoney,
  SignedPercent,
  formatHoldingPeriod,
  formatShares,
} from "@/components/Stocks/Figures";
import { sortHoldings } from "@/sdk/finance/stocks";
import type { SortableStockColumn } from "@/sdk/finance/stocks";
import { formatPercent } from "@/helpers/money";
import type { StockHolding } from "@/types/StockTypes";

import shared from "../Stocks.module.css";
import styles from "./HoldingsTable.module.css";

type Column = {
  key: string;
  header: string;
  sortKey?: SortableStockColumn;
  detailedOnly?: boolean;
  render: (holding: StockHolding) => React.ReactNode;
};

const COLUMNS: Column[] = [
  {
    key: "symbol",
    header: "Stock",
    sortKey: "symbol",
    render: (holding) => (
      <Link href={`/stocks/${holding.id}`} className={shared.symbolLink}>
        <span className={shared.symbol}>{holding.symbol}</span>
        <span className={shared.exchangeTag}>{holding.exchange}</span>
        {holding.name ? (
          <span className={shared.subName}>{holding.name}</span>
        ) : null}
      </Link>
    ),
  },
  {
    key: "quantity",
    header: "Qty",
    sortKey: "quantity",
    render: (h) => formatShares(h.figures.quantity),
  },
  {
    key: "averagePrice",
    header: "Avg price",
    render: (h) => <Money paise={h.figures.averagePrice} />,
  },
  {
    key: "lastPrice",
    header: "LTP",
    render: (h) =>
      h.figures.lastPrice === null ? (
        <span className={shared.muted}>No price</span>
      ) : (
        <span className={classnames({ [styles.stale]: h.quote?.stale })}>
          <Money paise={h.figures.lastPrice} />
        </span>
      ),
  },
  {
    key: "invested",
    header: "Invested",
    sortKey: "invested",
    render: (h) => <Money paise={h.figures.invested} />,
  },
  {
    key: "currentValue",
    header: "Current",
    sortKey: "currentValue",
    render: (h) => <Money paise={h.figures.currentValue} />,
  },
  {
    key: "pnl",
    header: "P&L",
    sortKey: "pnl",
    render: (h) => <SignedMoney paise={h.figures.pnl} />,
  },
  {
    key: "pnlPercent",
    header: "P&L %",
    sortKey: "pnlPercent",
    render: (h) => <SignedPercent value={h.figures.pnlPercent} />,
  },
  {
    key: "totalDayChange",
    header: "Day P&L",
    sortKey: "totalDayChange",
    render: (h) => <SignedMoney paise={h.figures.totalDayChange} />,
  },
  {
    key: "dayChangePercent",
    header: "Day %",
    sortKey: "dayChangePercent",
    render: (h) => <SignedPercent value={h.figures.dayChangePercent} />,
  },
  {
    key: "dayOnInvestment",
    header: "Day % of inv.",
    detailedOnly: true,
    render: (h) => (
      <SignedPercent value={h.figures.dayChangeOnInvestmentPercent} />
    ),
  },
  {
    key: "daysHeld",
    header: "Held",
    sortKey: "daysHeld",
    detailedOnly: true,
    render: (h) => formatHoldingPeriod(h.figures.daysHeld),
  },
  {
    key: "cagr",
    header: "CAGR",
    detailedOnly: true,
    render: (h) =>
      h.figures.cagrPercent === null ? (
        <span className={shared.muted}>-</span>
      ) : (
        formatPercent(h.figures.cagrPercent)
      ),
  },
];

const VIEW_OPTIONS = [
  { value: "compact", label: "Compact" },
  { value: "detailed", label: "Detailed" },
];

type Props = {
  holdings: StockHolding[];
};

/**
 * Every holding with its live valuation. Columns sort on click; the "Detailed" view adds the
 * figures a quick glance does not need (day move against cost, holding period, CAGR). Rows
 * reflow into labelled cards on phones.
 */
const HoldingsTable = ({ holdings }: Props) => {
  const [view, setView] = useState("compact");
  const [sort, setSort] = useState<{
    column: SortableStockColumn;
    direction: "asc" | "desc";
  }>({ column: "currentValue", direction: "desc" });

  const columns = COLUMNS.filter(
    (column) => view === "detailed" || !column.detailedOnly,
  );
  const rows = useMemo(
    () => sortHoldings(holdings, sort.column, sort.direction),
    [holdings, sort],
  );

  const toggleSort = (column: SortableStockColumn) =>
    setSort((current) =>
      current.column === column
        ? { column, direction: current.direction === "asc" ? "desc" : "asc" }
        : { column, direction: column === "symbol" ? "asc" : "desc" },
    );

  return (
    <div className={styles.root}>
      <div className={shared.toolbar}>
        <span className={shared.muted}>
          {holdings.length} holding{holdings.length === 1 ? "" : "s"} · click a
          column to sort
        </span>
        <SegmentedTabs
          options={VIEW_OPTIONS}
          value={view}
          onChange={setView}
          align="start"
          ariaLabel="Table columns"
        />
      </div>
      <div className={styles.wrapper}>
        <table className={styles.table} data-testid="holdings-table">
          <caption className={styles.caption}>Stock holdings</caption>
          <thead>
            <tr>
              {columns.map((column) => {
                const active =
                  column.sortKey !== undefined &&
                  sort.column === column.sortKey;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    className={classnames({
                      [styles.numeric]: column.key !== "symbol",
                    })}
                    aria-sort={
                      active
                        ? sort.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                  >
                    {column.sortKey ? (
                      <button
                        type="button"
                        className={styles.sortButton}
                        onClick={() =>
                          toggleSort(column.sortKey as SortableStockColumn)
                        }
                      >
                        {column.header}
                        {active ? (
                          sort.direction === "asc" ? (
                            <ArrowUpwardRoundedIcon fontSize="inherit" />
                          ) : (
                            <ArrowDownwardRoundedIcon fontSize="inherit" />
                          )
                        ) : null}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((holding) => (
              <tr key={holding.id} data-testid="holding-row">
                {columns.map((column) => (
                  <td
                    key={column.key}
                    data-label={column.header}
                    className={classnames({
                      [styles.numeric]: column.key !== "symbol",
                      [styles.symbolCell]: column.key === "symbol",
                    })}
                  >
                    {column.render(holding)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HoldingsTable;
