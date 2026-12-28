import HeroPanel from "@/components/Common/HeroPanel/HeroPanel";
import { formatPaise, formatPercent } from "@/helpers/money";
import { formatTimestamp } from "@/helpers/dates";
import type { PortfolioSummary } from "@/types/StockTypes";

type Props = {
  summary: PortfolioSummary;
  /** What the "as of" time refers to: market prices or fund NAVs. */
  asOfLabel?: string;
};

const signed = (paise: number) =>
  `${paise > 0 ? "+" : ""}${formatPaise(paise)}`;
const signedPercent = (value: number | null) =>
  value === null ? "" : ` (${value > 0 ? "+" : ""}${formatPercent(value)})`;

const toneOf = (value: number | null) =>
  value === null ? undefined : value >= 0 ? "up" : "down";

/** The portfolio's headline figures on the ink hero band. */
const PortfolioHero = ({ summary, asOfLabel = "Prices" }: Props) => {
  const booked = summary.realisedPnl + summary.dividends;

  return (
    <section aria-label="Portfolio totals">
      <HeroPanel
        caption={
          summary.quotesAsOf
            ? `${asOfLabel} as of ${formatTimestamp(summary.quotesAsOf)}`
            : `No live ${asOfLabel.toLowerCase()} yet`
        }
        items={[
          { label: "Invested", value: formatPaise(summary.invested) },
          {
            label: "Total P&L",
            value: (
              <span data-tone={toneOf(summary.pnl)}>
                {signed(summary.pnl)}
                <small>{signedPercent(summary.pnlPercent)}</small>
              </span>
            ),
          },
          {
            label: "Today",
            value: (
              <span data-tone={toneOf(summary.dayChange)}>
                {signed(summary.dayChange)}
                <small>{signedPercent(summary.dayChangePercent)}</small>
              </span>
            ),
          },
          ...(summary.realisedPnl !== 0 || summary.dividends !== 0
            ? [
                {
                  label: "Realised + dividends",
                  value: (
                    <span data-tone={toneOf(booked)}>{signed(booked)}</span>
                  ),
                },
              ]
            : []),
          {
            label: "XIRR",
            value: (
              <span
                data-tone={toneOf(summary.xirrPercent)}
                data-testid="stocks-xirr"
              >
                {summary.xirrPercent === null
                  ? "-"
                  : `${summary.xirrPercent > 0 ? "+" : ""}${formatPercent(summary.xirrPercent)}`}
              </span>
            ),
          },
          {
            label: "Holdings",
            value: (
              <>
                {summary.holdingsCount}
                {summary.unpricedCount > 0 ? (
                  <small> ({summary.unpricedCount} unpriced)</small>
                ) : null}
                {summary.closedCount > 0 ? (
                  <small> · {summary.closedCount} sold out</small>
                ) : null}
              </>
            ),
          },
        ]}
        label="Current value"
        testId="stocks-hero"
        value={
          <span data-testid="stocks-current-value">
            {formatPaise(summary.currentValue)}
          </span>
        }
      />
    </section>
  );
};

export default PortfolioHero;
