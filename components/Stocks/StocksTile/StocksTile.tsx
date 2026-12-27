"use client";

import type { ReactNode } from "react";
import CandlestickChartOutlinedIcon from "uireload/icons/CandlestickChartOutlined";
import DonutChartIcon from "uireload/icons/DonutChart";
import { LinkCard } from "@/components/Elements";
import { SignedMoney, SignedPercent } from "@/components/Stocks/Figures";
import { formatPaise } from "@/helpers/money";
import { PATHS } from "@/constants/path";
import type { PortfolioSummary } from "@/types/StockTypes";

import styles from "./StocksTile.module.css";

type TileSummary = Pick<
  PortfolioSummary,
  | "holdingsCount"
  | "currentValue"
  | "invested"
  | "pnl"
  | "pnlPercent"
  | "dayChange"
>;

type Props = {
  href: string;
  title: string;
  icon: ReactNode;
  testId: string;
  emptyHint: string;
  /** From `/investments/overview`; `undefined` while it loads. */
  summary: TileSummary | undefined;
  /** Set when the overview request failed. */
  error: unknown;
};

/**
 * A market-priced portfolio in one card, for `/investments`. Kept separate from the investment
 * totals above it: those come from `/investments`, these from live prices and NAVs.
 */
const MarketTile = ({ href, title, icon, testId, emptyHint, summary, error }: Props) => {
  return (
    <LinkCard
      data-testid={testId}
      description={
        summary && summary.holdingsCount > 0 ? (
          <span className={styles.figures}>
            <span className={styles.value}>
              {formatPaise(summary.currentValue)}
            </span>
            <span>
              Invested {formatPaise(summary.invested)} · P&amp;L{" "}
              <SignedMoney paise={summary.pnl} />{" "}
              <SignedPercent value={summary.pnlPercent} />
            </span>
            <span>
              Today <SignedMoney paise={summary.dayChange} /> ·{" "}
              {summary.holdingsCount} holding
              {summary.holdingsCount === 1 ? "" : "s"}
            </span>
          </span>
        ) : error && !summary ? (
          `Open ${title.toLowerCase()}`
        ) : summary ? (
          emptyHint
        ) : (
          "Loading live prices…"
        )
      }
      href={href}
      icon={icon}
      title={title}
    />
  );
};

type TileProps = Pick<Props, "summary" | "error">;

/** The share portfolio tile. */
const StocksTile = (props: TileProps) => (
  <MarketTile
    href={PATHS.STOCKS}
    title="Stocks"
    icon={<CandlestickChartOutlinedIcon />}
    testId="stocks-tile"
    emptyHint="Track your shares at live market prices"
    {...props}
  />
);

/** The mutual fund tile. */
export const FundsTile = (props: TileProps) => (
  <MarketTile
    href={PATHS.MUTUAL_FUNDS}
    title="Mutual Funds"
    icon={<DonutChartIcon />}
    testId="funds-tile"
    emptyHint="Track funds and SIPs at the latest NAV"
    {...props}
  />
);

export default StocksTile;
