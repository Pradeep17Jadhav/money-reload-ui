"use client";

import classnames from "classnames";
import { useMemo, useState } from "react";
import Link from "next/link";
import { DataTable, useStoredState } from "uireload";
import { Sparkline } from "uireload/components/sparkline";
import type { DataTableColumn, DataTableSort } from "uireload";
import ViewColumnOutlinedIcon from "uireload/icons/ViewColumnOutlined";
import {
  ActionButton,
  Checkbox,
  Popover,
  SelectField,
} from "@/components/Elements";
import PhoneCell from "@/components/Records/CompactRows/PhoneCell";
import compact from "@/components/Records/CompactRows/CompactRows.module.css";
import {
  Money,
  SignedMoney,
  SignedPercent,
  formatHoldingPeriod,
  formatShares,
} from "@/components/Stocks/Figures";
import { sortHoldings, yearRangePosition } from "@/sdk/finance/stocks";
import type { SortableStockColumn } from "@/sdk/finance/stocks";
import { formatPaise, formatPercent } from "@/helpers/money";
import type { StockHolding } from "@/types/StockTypes";

import shared from "../Stocks.module.css";
import styles from "./HoldingsTable.module.css";

type Column = {
  key: string;
  header: string;
  sortKey?: SortableStockColumn;
  /** Hidden until the user turns it on in the column chooser. */
  detailedOnly?: boolean;
  render: (holding: StockHolding, closes?: number[]) => React.ReactNode;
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
        <Money paise={h.figures.lastPrice} />
      ),
  },
  {
    key: "trend",
    header: "6M trend",
    render: (h, closes) =>
      closes ? (
        <Sparkline
          label={`${h.symbol} price over six months`}
          values={closes}
          tone="trend"
          type="area"
          dots="last"
          formatValue={formatPaise}
          locale="en-IN"
        />
      ) : (
        <span className={shared.muted}>-</span>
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
    key: "xirr",
    header: "XIRR",
    sortKey: "xirrPercent",
    render: (h) =>
      h.figures.xirrPercent === null ? (
        <span className={shared.muted}>-</span>
      ) : (
        <SignedPercent value={h.figures.xirrPercent} />
      ),
  },
  {
    key: "realisedPnl",
    header: "Realised",
    sortKey: "realisedPnl",
    detailedOnly: true,
    render: (h) => <SignedMoney paise={h.figures.realisedPnl} />,
  },
  {
    key: "dividends",
    header: "Dividends",
    detailedOnly: true,
    render: (h) => <Money paise={h.figures.dividends} />,
  },
  {
    key: "totalReturn",
    header: "Total return",
    sortKey: "totalReturn",
    detailedOnly: true,
    render: (h) => <SignedMoney paise={h.figures.totalReturn} />,
  },
  {
    key: "yearRange",
    header: "52W range",
    detailedOnly: true,
    render: (h) => {
      const position = yearRangePosition(h);
      if (position === null) return <span className={shared.muted}>-</span>;
      return (
        <span
          className={styles.yearRange}
          title={`52-week low ${((h.quote?.yearLow ?? 0) / 100).toFixed(2)} · high ${((h.quote?.yearHigh ?? 0) / 100).toFixed(2)}`}
        >
          <Money paise={h.quote?.yearLow} />
          <span
            className={styles.yearTrack}
            role="img"
            aria-label={`${Math.round(position)}% of the way from the 52-week low to the high`}
          >
            <span
              className={styles.yearMarker}
              style={{ left: `${position}%` }}
            />
          </span>
          <Money paise={h.quote?.yearHigh} />
        </span>
      );
    },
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

const SORT_OPTIONS = COLUMNS.flatMap(({ header, sortKey }) =>
  sortKey ? [{ value: sortKey, label: header }] : [],
);

/** localStorage key for the chosen columns; the stock column is always shown. */
export const HOLDINGS_COLUMNS_KEY = "moneyreload.stocks.columns";

const DEFAULT_COLUMNS = COLUMNS.filter((column) => !column.detailedOnly).map(
  (column) => column.key,
);
const ALL_COLUMNS = COLUMNS.map((column) => column.key);

/** The stored choice without anything this version does not know, or the default columns. */
const toKnownColumns = (stored: unknown): string[] => {
  const known = Array.isArray(stored)
    ? ALL_COLUMNS.filter((key) => stored.includes(key))
    : [];
  return known.length > 0 ? known : DEFAULT_COLUMNS;
};

type Props = {
  holdings: StockHolding[];
  /** Recent closing prices by holding id, for the trend column. */
  trends?: Record<string, number[]>;
};

/**
 * Every holding with its live valuation. Columns sort on click, and the column chooser picks
 * which figures show (remembered in this browser). On a phone each holding is a short row.
 */
const HoldingsTable = ({ holdings, trends = {} }: Props) => {
  const [stored, setStored] = useStoredState<string[]>(
    HOLDINGS_COLUMNS_KEY,
    DEFAULT_COLUMNS,
  );
  const visible = toKnownColumns(stored);
  const [chooserAnchor, setChooserAnchor] = useState<HTMLElement | null>(null);
  const [sort, setSort] = useState<{
    column: SortableStockColumn;
    direction: "asc" | "desc";
  }>({ column: "currentValue", direction: "desc" });

  const chooseColumns = (keys: string[]) => {
    setStored(
      ALL_COLUMNS.filter((key) => key === "symbol" || keys.includes(key)),
    );
  };

  const toggleColumn = (key: string) =>
    chooseColumns(
      visible.includes(key)
        ? visible.filter((item) => item !== key)
        : [...visible, key],
    );

  const columns = COLUMNS.filter(
    (column) => column.key === "symbol" || visible.includes(column.key),
  );
  const rows = useMemo(
    () => sortHoldings(holdings, sort.column, sort.direction),
    [holdings, sort],
  );

  /** The table hands back `null` on the third press; here a column is always sorted. */
  const handleSortChange = (next: DataTableSort | null) =>
    setSort((current) => {
      const column = COLUMNS.find(({ key }) => key === next?.id)?.sortKey;
      return next && column
        ? { column, direction: next.direction }
        : {
            column: current.column,
            direction: current.direction === "asc" ? "desc" : "asc",
          };
    });

  const tableColumns: DataTableColumn<StockHolding>[] = columns.map(
    ({ key, header, render, sortKey }) => ({
      align: key === "symbol" ? undefined : "end",
      cell: (holding) => (
        <PhoneCell role={key === "currentValue" ? "lead" : "fact"}>
          {render(holding, trends[holding.id])}
        </PhoneCell>
      ),
      firstDirection: key === "symbol" ? "asc" : "desc",
      header,
      id: key,
      sortable: sortKey !== undefined,
    }),
  );

  return (
    <DataTable
      actions={
        <>
          {/* The headings that sort are out of sight on a phone. */}
          <SelectField
            className={styles.sortSelect}
            aria-label="Sort holdings by"
            value={sort.column}
            onValueChange={(value) => {
              const column = value as SortableStockColumn;
              setSort({
                column,
                direction: column === "symbol" ? "asc" : "desc",
              });
            }}
            options={SORT_OPTIONS}
          />
          <ActionButton
            className={styles.columnsButton}
            size="sm"
            variant="outline"
            aria-haspopup="dialog"
            aria-expanded={chooserAnchor !== null}
            onClick={(event) => setChooserAnchor(event.currentTarget)}
            data-testid="holdings-columns-button"
            startIcon={<ViewColumnOutlinedIcon />}
          >
            Columns
          </ActionButton>
          <Popover
            open={chooserAnchor !== null}
            anchorEl={chooserAnchor}
            onClose={() => setChooserAnchor(null)}
            label="Columns to show"
          >
            <div
              className={styles.chooser}
              role="group"
              aria-label="Columns to show"
              data-testid="holdings-columns"
            >
              <div className={styles.chooserPresets}>
                <ActionButton
                  size="sm"
                  variant="outline"
                  onClick={() => chooseColumns(DEFAULT_COLUMNS)}
                >
                  Compact
                </ActionButton>
                <ActionButton
                  size="sm"
                  variant="outline"
                  onClick={() => chooseColumns(ALL_COLUMNS)}
                >
                  All columns
                </ActionButton>
              </div>
              {COLUMNS.filter((column) => column.key !== "symbol").map(
                (column) => (
                  <Checkbox
                    key={column.key}
                    checked={visible.includes(column.key)}
                    onCheckedChange={() => toggleColumn(column.key)}
                    label={column.header}
                    className={styles.chooserOption}
                  />
                ),
              )}
            </div>
          </Popover>
        </>
      }
      className={classnames(styles.table, compact.table)}
      columns={tableColumns}
      data-testid="holdings-table"
      description={
        <>
          {`${holdings.length} holding${holdings.length === 1 ? "" : "s"}`}
          <span className={styles.sortHint}> · click a column to sort</span>
        </>
      }
      getRowId={({ id }) => id}
      getRowProps={() => ({
        className: undefined,
        "data-testid": "holding-row",
      })}
      label="Stock holdings"
      narrowColumns="cards"
      onSortChange={handleSortChange}
      rows={rows}
      sort={{
        id: COLUMNS.find(({ sortKey }) => sortKey === sort.column)?.key ?? "",
        direction: sort.direction,
      }}
      sortMode="server"
      stickyFirstColumn
    />
  );
};

export default HoldingsTable;
