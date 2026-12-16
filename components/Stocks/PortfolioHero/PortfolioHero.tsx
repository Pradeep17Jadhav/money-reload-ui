import { formatPaise, formatPercent } from "@/helpers/money";
import { formatTimestamp } from "@/helpers/dates";
import type { PortfolioSummary } from "@/types/StockTypes";

import styles from "./PortfolioHero.module.css";

type Props = {
  summary: PortfolioSummary;
  /** What the "as of" time refers to: market prices or fund NAVs. */
  asOfLabel?: string;
};

const signed = (paise: number) =>
  `${paise > 0 ? "+" : ""}${formatPaise(paise)}`;
const signedPercent = (value: number | null) =>
  value === null ? "" : ` (${value > 0 ? "+" : ""}${formatPercent(value)})`;

/** The portfolio's headline figures on the ink hero band. */
const PortfolioHero = ({ summary, asOfLabel = "Prices" }: Props) => (
  <section
    className={styles.hero}
    aria-label="Portfolio totals"
    data-testid="stocks-hero"
  >
    <div className={styles.main}>
      <span className={styles.label}>Current value</span>
      <span className={styles.value} data-testid="stocks-current-value">
        {formatPaise(summary.currentValue)}
      </span>
      <span className={styles.asOf}>
        {summary.quotesAsOf
          ? `${asOfLabel} as of ${formatTimestamp(summary.quotesAsOf)}${summary.stale ? " · some could not be refreshed" : ""}`
          : `No live ${asOfLabel.toLowerCase()} yet`}
      </span>
    </div>
    <dl className={styles.grid}>
      <div className={styles.stat}>
        <dt>Invested</dt>
        <dd>{formatPaise(summary.invested)}</dd>
      </div>
      <div className={styles.stat}>
        <dt>Total P&amp;L</dt>
        <dd data-tone={summary.pnl >= 0 ? "up" : "down"}>
          {signed(summary.pnl)}
          <small>{signedPercent(summary.pnlPercent)}</small>
        </dd>
      </div>
      <div className={styles.stat}>
        <dt>Today</dt>
        <dd data-tone={summary.dayChange >= 0 ? "up" : "down"}>
          {signed(summary.dayChange)}
          <small>{signedPercent(summary.dayChangePercent)}</small>
        </dd>
      </div>
      {summary.realisedPnl !== 0 || summary.dividends !== 0 ? (
        <div className={styles.stat}>
          <dt>Realised + dividends</dt>
          <dd
            data-tone={
              summary.realisedPnl + summary.dividends >= 0 ? "up" : "down"
            }
          >
            {signed(summary.realisedPnl + summary.dividends)}
          </dd>
        </div>
      ) : null}
      <div className={styles.stat}>
        <dt>XIRR</dt>
        <dd
          data-tone={
            summary.xirrPercent === null
              ? undefined
              : summary.xirrPercent >= 0
                ? "up"
                : "down"
          }
          data-testid="stocks-xirr"
        >
          {summary.xirrPercent === null
            ? "-"
            : `${summary.xirrPercent > 0 ? "+" : ""}${formatPercent(summary.xirrPercent)}`}
        </dd>
      </div>
      <div className={styles.stat}>
        <dt>Holdings</dt>
        <dd>
          {summary.holdingsCount}
          {summary.unpricedCount > 0 ? (
            <small> ({summary.unpricedCount} unpriced)</small>
          ) : null}
          {summary.closedCount > 0 ? (
            <small> · {summary.closedCount} sold out</small>
          ) : null}
        </dd>
      </div>
    </dl>
  </section>
);

export default PortfolioHero;
