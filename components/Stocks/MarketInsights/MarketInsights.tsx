"use client";

import Link from "next/link";
import classnames from "classnames";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SignedMoney, SignedPercent } from "@/components/Stocks/Figures";
import { formatPaise, formatPercent, paiseToRupees } from "@/helpers/money";
import type {
  PortfolioSummary,
  RankedHolding,
  StockHolding,
} from "@/types/StockTypes";

import shared from "../Stocks.module.css";
import styles from "./MarketInsights.module.css";

type Props = {
  summary: PortfolioSummary;
  holdings: StockHolding[];
};

const compact = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

/** Heat level 1-5 by size of today's move; 0 for no move. */
export const heatLevel = (percent: number | null) => {
  if (percent === null || percent === 0) return 0;
  const size = Math.abs(percent);
  if (size >= 5) return 5;
  if (size >= 3) return 4;
  if (size >= 1.5) return 3;
  if (size >= 0.5) return 2;
  return 1;
};

const MoverList = ({
  title,
  items,
  empty,
  testId,
}: {
  title: string;
  items: RankedHolding[];
  empty: string;
  testId: string;
}) => (
  <section className={shared.panel} data-testid={testId}>
    <div className={shared.panelHead}>
      <h3 className={shared.panelTitle}>{title}</h3>
      <p className={shared.panelHint}>Today</p>
    </div>
    {items.length === 0 ? (
      <p className={shared.muted}>{empty}</p>
    ) : (
      <ol className={styles.movers}>
        {items.map((item) => (
          <li key={item.id} className={styles.mover}>
            <Link href={`/stocks/${item.id}`} className={shared.symbolLink}>
              <span className={shared.symbol}>{item.symbol}</span>
              {item.name ? (
                <span className={shared.subName}>{item.name}</span>
              ) : null}
            </Link>
            <span className={styles.moverFigures}>
              <SignedPercent value={item.dayChangePercent} />
              <SignedMoney
                paise={item.totalDayChange}
                className={styles.moverMoney}
              />
            </span>
          </li>
        ))}
      </ol>
    )}
  </section>
);

/**
 * The "how did today go" view: money flow, advance/decline, top movers, the biggest overall
 * winners and losers, and a heatmap of today's move per holding. All figures come from the
 * server's summary; nothing is recomputed here.
 */
const MarketInsights = ({ summary, holdings }: Props) => {
  const moved = summary.advancers + summary.decliners + summary.unchanged;
  const advancePercent = moved === 0 ? 0 : (summary.advancers / moved) * 100;
  const declinePercent = moved === 0 ? 0 : (summary.decliners / moved) * 100;

  const pnlRows = [
    ...summary.topProfits,
    ...[...summary.topLosses].reverse(),
  ].map((item) => ({
    symbol: item.symbol,
    invested: paiseToRupees(item.invested),
    current: paiseToRupees(item.currentValue),
  }));

  const heat = holdings
    .filter((holding) => holding.figures.currentValue !== null)
    .sort(
      (a, b) =>
        (b.figures.dayChangePercent ?? 0) - (a.figures.dayChangePercent ?? 0),
    );

  return (
    <div className={shared.stack}>
      <div className={shared.grid2}>
        <section className={shared.panel} data-testid="money-flow">
          <div className={shared.panelHead}>
            <h3 className={shared.panelTitle}>Money flow today</h3>
          </div>
          <dl className={styles.flow}>
            <div>
              <dt>Gains from rising stocks</dt>
              <dd className={shared.profit}>
                +{formatPaise(summary.gainsToday)}
              </dd>
            </div>
            <div>
              <dt>Losses from falling stocks</dt>
              <dd className={shared.loss}>
                -{formatPaise(summary.lossesToday)}
              </dd>
            </div>
            <div>
              <dt>Net</dt>
              <dd>
                <SignedMoney paise={summary.dayChange} />{" "}
                <SignedPercent value={summary.dayChangePercent} />
              </dd>
            </div>
          </dl>
        </section>

        <section className={shared.panel} data-testid="advance-decline">
          <div className={shared.panelHead}>
            <h3 className={shared.panelTitle}>Advance / decline</h3>
            <p className={shared.panelHint}>
              {moved} of {summary.holdingsCount} priced today
            </p>
          </div>
          <div
            className={styles.adBar}
            role="img"
            aria-label={`${summary.advancers} up, ${summary.decliners} down, ${summary.unchanged} unchanged`}
          >
            <span
              className={styles.adUp}
              style={{ width: `${advancePercent}%` }}
            />
            <span
              className={styles.adDown}
              style={{ width: `${declinePercent}%` }}
            />
          </div>
          <div className={styles.adLegend}>
            <span className={shared.profit}>{summary.advancers} up</span>
            <span className={shared.flat}>{summary.unchanged} unchanged</span>
            <span className={shared.loss}>{summary.decliners} down</span>
          </div>
        </section>
      </div>

      <div className={shared.grid2}>
        <MoverList
          title="Top gainers"
          items={summary.topGainers}
          empty="Nothing you hold is up today."
          testId="top-gainers"
        />
        <MoverList
          title="Top losers"
          items={summary.topLosers}
          empty="Nothing you hold is down today."
          testId="top-losers"
        />
      </div>

      {pnlRows.length > 0 ? (
        <section className={shared.panel} data-testid="pnl-chart">
          <div className={shared.panelHead}>
            <h3 className={shared.panelTitle}>
              Biggest winners and losers overall
            </h3>
            <p className={shared.panelHint}>Invested vs current value</p>
          </div>
          <figure className={styles.chart}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={pnlRows}
                margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 6"
                  vertical={false}
                  stroke="var(--border-color)"
                />
                <XAxis
                  dataKey="symbol"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--foreground-caption)", fontSize: 12 }}
                />
                <YAxis
                  tickFormatter={compact}
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tick={{ fill: "var(--foreground-caption)", fontSize: 12 }}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    formatPaise(Math.round(value * 100)),
                    name,
                  ]}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid var(--border-color)",
                    background: "var(--surface-raised)",
                    boxShadow: "var(--shadow-md)",
                  }}
                />
                <Legend />
                <Bar
                  dataKey="invested"
                  name="Invested"
                  fill="var(--chart-2)"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="current"
                  name="Current value"
                  fill="var(--chart-1)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </figure>
        </section>
      ) : null}

      {heat.length > 0 ? (
        <section className={shared.panel} data-testid="day-heatmap">
          <div className={shared.panelHead}>
            <h3 className={shared.panelTitle}>Today&apos;s heatmap</h3>
            <p className={shared.panelHint}>Tile size follows current value</p>
          </div>
          <ul className={styles.heatmap}>
            {heat.map((holding) => {
              const percent = holding.figures.dayChangePercent;
              const level = heatLevel(percent);
              const direction = (percent ?? 0) >= 0 ? "up" : "down";
              const share =
                summary.currentValue > 0
                  ? (holding.figures.currentValue ?? 0) / summary.currentValue
                  : 0;
              return (
                <li
                  key={holding.id}
                  className={classnames(
                    styles.heatTile,
                    styles[`${direction}${level}`],
                  )}
                  style={{ flexGrow: Math.max(1, Math.round(share * 100)) }}
                >
                  <Link
                    href={`/stocks/${holding.id}`}
                    className={styles.heatLink}
                  >
                    <span className={styles.heatSymbol}>{holding.symbol}</span>
                    <span className={styles.heatFigure}>
                      {percent === null
                        ? "-"
                        : `${percent > 0 ? "+" : ""}${formatPercent(percent)}`}
                    </span>
                    <span className={styles.heatFigure}>
                      {holding.figures.totalDayChange === null
                        ? ""
                        : formatPaise(holding.figures.totalDayChange)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
};

export default MarketInsights;
