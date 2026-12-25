"use client";

import Link from "next/link";
import { Money, SignedMoney, SignedPercent } from "@/components/Stocks/Figures";
import { formatNav, formatUnits } from "@/sdk/finance/mutualFunds";
import { PATHS } from "@/constants/path";
import type { FundHolding } from "@/types/MutualFundTypes";

import shared from "@/components/Stocks/Stocks.module.css";
import compact from "@/components/Records/CompactRows/CompactRows.module.css";
import styles from "./MutualFunds.module.css";

/** Every fund with its value at the latest NAV, largest first. Reflows into cards on phones. */
const FundsTable = ({ funds }: { funds: FundHolding[] }) => {
  const sorted = [...funds].sort(
    (a, b) =>
      (b.figures.currentValue ?? b.figures.invested) -
      (a.figures.currentValue ?? a.figures.invested),
  );
  return (
    <div className={styles.tableWrap}>
      <table
        className={`${styles.table} ${compact.stacked}`}
        data-testid="funds-table"
      >
        <thead>
          <tr>
            <th scope="col">Fund</th>
            <th scope="col" className={styles.numeric}>
              Units
            </th>
            <th scope="col" className={styles.numeric}>
              Avg NAV
            </th>
            <th scope="col" className={styles.numeric}>
              NAV
            </th>
            <th scope="col" className={styles.numeric}>
              Invested
            </th>
            <th scope="col" className={styles.numeric}>
              Current
            </th>
            <th scope="col" className={styles.numeric}>
              P&amp;L
            </th>
            <th scope="col" className={styles.numeric}>
              Day
            </th>
            <th scope="col" className={styles.numeric}>
              XIRR
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((fund) => (
            <tr key={fund.id}>
              <td data-label="Fund">
                <Link
                  href={`${PATHS.MUTUAL_FUNDS}/${fund.id}`}
                  className={shared.symbolLink}
                >
                  <span className={styles.fundName}>{fund.name}</span>
                  <span className={shared.subName}>
                    {[fund.amc, fund.category].filter(Boolean).join(" · ") ||
                      `Scheme ${fund.schemeCode}`}
                  </span>
                </Link>
              </td>
              <td data-label="Units" className={styles.numeric}>
                {formatUnits(fund.figures.units)}
              </td>
              <td data-label="Avg NAV" className={styles.numeric}>
                {formatNav(fund.figures.averageNav)}
              </td>
              <td data-label="NAV" className={styles.numeric}>
                {fund.nav ? (
                  <span title={`NAV of ${fund.nav.navDate}`}>
                    {formatNav(fund.nav.nav)}
                  </span>
                ) : (
                  <span className={shared.muted}>No NAV</span>
                )}
              </td>
              <td data-label="Invested" className={styles.numeric}>
                <Money paise={fund.figures.invested} />
              </td>
              <td data-label="Current" className={styles.numeric}>
                <Money paise={fund.figures.currentValue} />
              </td>
              <td data-label="P&L" className={styles.numeric}>
                <SignedMoney paise={fund.figures.pnl} />{" "}
                <SignedPercent value={fund.figures.pnlPercent} />
              </td>
              <td data-label="Day" className={styles.numeric}>
                <SignedMoney paise={fund.figures.totalDayChange} />
              </td>
              <td data-label="XIRR" className={styles.numeric}>
                {fund.figures.xirrPercent === null ? (
                  <span className={shared.muted}>-</span>
                ) : (
                  <SignedPercent value={fund.figures.xirrPercent} />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default FundsTable;
