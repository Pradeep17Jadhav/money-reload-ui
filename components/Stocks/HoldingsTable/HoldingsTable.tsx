"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import classnames from "classnames";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import ArrowDownwardRoundedIcon from "@mui/icons-material/ArrowDownwardRounded";
import ViewColumnOutlinedIcon from "@mui/icons-material/ViewColumnOutlined";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Popover from "@mui/material/Popover";
import {
  Money,
  SignedMoney,
  SignedPercent,
  formatHoldingPeriod,
  formatShares,
} from "@/components/Stocks/Figures";
import { sortHoldings, yearRangePosition } from "@/sdk/finance/stocks";
import type { SortableStockColumn } from "@/sdk/finance/stocks";
import { formatPercent } from "@/helpers/money";
import type { StockHolding } from "@/types/StockTypes";

import shared from "../Stocks.module.css";
import styles from "./HoldingsTable.module.css";

type Column = {
  key: string;
  header: string;
  sortKey?: SortableStockColumn;
  /** Hidden until the user turns it on in the column chooser. */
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

/** localStorage key for the chosen columns; the stock column is always shown. */
export const HOLDINGS_COLUMNS_KEY = "moneyreload.stocks.columns";

const DEFAULT_COLUMNS = COLUMNS.filter((column) => !column.detailedOnly).map(
  (column) => column.key,
);
const ALL_COLUMNS = COLUMNS.map((column) => column.key);

const readStoredColumns = (): string[] | null => {
  try {
    const raw = window.localStorage.getItem(HOLDINGS_COLUMNS_KEY);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const known = parsed.filter(
      (key): key is string =>
        typeof key === "string" && ALL_COLUMNS.includes(key),
    );
    return known.length > 0 ? known : null;
  } catch {
    return null;
  }
};

const storeColumns = (keys: string[]) => {
  try {
    window.localStorage.setItem(HOLDINGS_COLUMNS_KEY, JSON.stringify(keys));
  } catch {
    // Storage full or blocked: the choice simply lasts for this visit.
  }
};

type Props = {
  holdings: StockHolding[];
};

/**
 * Every holding with its live valuation. Columns sort on click, and the column chooser picks
 * which figures show (remembered in this browser). Rows reflow into labelled cards on phones.
 */
const HoldingsTable = ({ holdings }: Props) => {
  const [visible, setVisible] = useState<string[]>(DEFAULT_COLUMNS);
  const [chooserAnchor, setChooserAnchor] = useState<HTMLElement | null>(null);
  const [sort, setSort] = useState<{
    column: SortableStockColumn;
    direction: "asc" | "desc";
  }>({ column: "currentValue", direction: "desc" });

  // Read after mount so the server render and the first client render agree.
  useEffect(() => {
    const stored = readStoredColumns();
    if (stored) setVisible(stored);
  }, []);

  const chooseColumns = (keys: string[]) => {
    const next = ALL_COLUMNS.filter(
      (key) => key === "symbol" || keys.includes(key),
    );
    setVisible(next);
    storeColumns(next);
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
        <button
          type="button"
          className={classnames(shared.secondaryButton, styles.columnsButton)}
          aria-haspopup="dialog"
          aria-expanded={chooserAnchor !== null}
          onClick={(event) => setChooserAnchor(event.currentTarget)}
          data-testid="holdings-columns-button"
        >
          <ViewColumnOutlinedIcon fontSize="small" />
          Columns
        </button>
        <Popover
          open={chooserAnchor !== null}
          anchorEl={chooserAnchor}
          onClose={() => setChooserAnchor(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <div
            className={styles.chooser}
            role="group"
            aria-label="Columns to show"
            data-testid="holdings-columns"
          >
            <div className={styles.chooserPresets}>
              <button
                type="button"
                className={styles.chooserPreset}
                onClick={() => chooseColumns(DEFAULT_COLUMNS)}
              >
                Compact
              </button>
              <button
                type="button"
                className={styles.chooserPreset}
                onClick={() => chooseColumns(ALL_COLUMNS)}
              >
                All columns
              </button>
            </div>
            {COLUMNS.filter((column) => column.key !== "symbol").map(
              (column) => (
                <FormControlLabel
                  key={column.key}
                  className={styles.chooserOption}
                  control={
                    <Checkbox
                      size="small"
                      checked={visible.includes(column.key)}
                      onChange={() => toggleColumn(column.key)}
                    />
                  }
                  label={column.header}
                />
              ),
            )}
          </div>
        </Popover>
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
