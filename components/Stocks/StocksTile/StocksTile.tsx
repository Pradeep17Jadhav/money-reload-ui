"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import CandlestickChartOutlinedIcon from "@mui/icons-material/CandlestickChartOutlined";
import DonutSmallOutlinedIcon from "@mui/icons-material/DonutSmallOutlined";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import { useAuth } from "@/contexts/authContext";
import { SignedMoney, SignedPercent } from "@/components/Stocks/Figures";
import { formatPaise } from "@/helpers/money";
import { getStockSummary } from "@/services/finance/stocks";
import { getFundPortfolio } from "@/services/finance/mutualFunds";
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
  load: (
    request: ReturnType<typeof useAuth>["authorisedRequest"],
  ) => Promise<TileSummary>;
};

/**
 * A market-priced portfolio in one card, for `/investments`. Kept separate from the investment
 * totals above it: those come from `/investments`, these from live prices and NAVs.
 */
const MarketTile = ({ href, title, icon, testId, emptyHint, load }: Props) => {
  const { authorisedRequest } = useAuth();
  const [summary, setSummary] = useState<TileSummary | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    load(authorisedRequest)
      .then((result) => {
        if (!cancelled) setSummary(result);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [authorisedRequest, load]);

  return (
    <Link href={href} className={styles.tile} data-testid={testId}>
      <span className={styles.icon}>{icon}</span>
      <span className={styles.body}>
        <span className={styles.title}>{title}</span>
        {summary && summary.holdingsCount > 0 ? (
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
        ) : (
          <span className={styles.hint}>
            {failed
              ? `Open ${title.toLowerCase()}`
              : summary
                ? emptyHint
                : "Loading live prices…"}
          </span>
        )}
      </span>
      <ChevronRightRoundedIcon className={styles.chevron} />
    </Link>
  );
};

const loadStocks: Props["load"] = (request) =>
  getStockSummary(request).then((result) => result.summary);

const loadFunds: Props["load"] = (request) =>
  getFundPortfolio(request).then((result) => result.summary);

/** The share portfolio tile. */
const StocksTile = () => (
  <MarketTile
    href={PATHS.STOCKS}
    title="Stocks"
    icon={<CandlestickChartOutlinedIcon />}
    testId="stocks-tile"
    emptyHint="Track your shares at live market prices"
    load={loadStocks}
  />
);

/** The mutual fund tile. */
export const FundsTile = () => (
  <MarketTile
    href={PATHS.MUTUAL_FUNDS}
    title="Mutual Funds"
    icon={<DonutSmallOutlinedIcon />}
    testId="funds-tile"
    emptyHint="Track funds and SIPs at the latest NAV"
    load={loadFunds}
  />
);

export default StocksTile;
