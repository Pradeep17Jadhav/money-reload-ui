"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CandlestickChartOutlinedIcon from "@mui/icons-material/CandlestickChartOutlined";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import { useAuth } from "@/contexts/authContext";
import { SignedMoney, SignedPercent } from "@/components/Stocks/Figures";
import { formatPaise } from "@/helpers/money";
import { getStockSummary } from "@/services/finance/stocks";
import { PATHS } from "@/constants/path";
import type { PortfolioSummary } from "@/types/StockTypes";

import styles from "./StocksTile.module.css";

/**
 * The stock portfolio in one card, for `/investments`. Kept separate from the investment
 * totals above it: those come from `/investments`, these from live market prices.
 */
const StocksTile = () => {
  const { authorisedRequest } = useAuth();
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getStockSummary(authorisedRequest)
      .then((result) => {
        if (!cancelled) setSummary(result.summary);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [authorisedRequest]);

  return (
    <Link href={PATHS.STOCKS} className={styles.tile} data-testid="stocks-tile">
      <span className={styles.icon}>
        <CandlestickChartOutlinedIcon />
      </span>
      <span className={styles.body}>
        <span className={styles.title}>Stocks</span>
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
              ? "Open your share portfolio"
              : summary
                ? "Track your shares at live market prices"
                : "Loading live prices…"}
          </span>
        )}
      </span>
      <ChevronRightRoundedIcon className={styles.chevron} />
    </Link>
  );
};

export default StocksTile;
