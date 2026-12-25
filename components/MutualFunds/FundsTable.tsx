"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@/components/Elements";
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
      <Table
        plain
        className={`${styles.table} ${compact.stacked}`}
        data-testid="funds-table"
      >
        <TableHead>
          <TableRow>
            <TableCell as="th" scope="col">
              Fund
            </TableCell>
            <TableCell as="th" scope="col" className={styles.numeric}>
              Units
            </TableCell>
            <TableCell as="th" scope="col" className={styles.numeric}>
              Avg NAV
            </TableCell>
            <TableCell as="th" scope="col" className={styles.numeric}>
              NAV
            </TableCell>
            <TableCell as="th" scope="col" className={styles.numeric}>
              Invested
            </TableCell>
            <TableCell as="th" scope="col" className={styles.numeric}>
              Current
            </TableCell>
            <TableCell as="th" scope="col" className={styles.numeric}>
              P&amp;L
            </TableCell>
            <TableCell as="th" scope="col" className={styles.numeric}>
              Day
            </TableCell>
            <TableCell as="th" scope="col" className={styles.numeric}>
              XIRR
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sorted.map((fund) => (
            <TableRow key={fund.id}>
              <TableCell data-label="Fund">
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
              </TableCell>
              <TableCell data-label="Units" className={styles.numeric}>
                {formatUnits(fund.figures.units)}
              </TableCell>
              <TableCell data-label="Avg NAV" className={styles.numeric}>
                {formatNav(fund.figures.averageNav)}
              </TableCell>
              <TableCell data-label="NAV" className={styles.numeric}>
                {fund.nav ? (
                  <span title={`NAV of ${fund.nav.navDate}`}>
                    {formatNav(fund.nav.nav)}
                  </span>
                ) : (
                  <span className={shared.muted}>No NAV</span>
                )}
              </TableCell>
              <TableCell data-label="Invested" className={styles.numeric}>
                <Money paise={fund.figures.invested} />
              </TableCell>
              <TableCell data-label="Current" className={styles.numeric}>
                <Money paise={fund.figures.currentValue} />
              </TableCell>
              <TableCell data-label="P&L" className={styles.numeric}>
                <SignedMoney paise={fund.figures.pnl} />{" "}
                <SignedPercent value={fund.figures.pnlPercent} />
              </TableCell>
              <TableCell data-label="Day" className={styles.numeric}>
                <SignedMoney paise={fund.figures.totalDayChange} />
              </TableCell>
              <TableCell data-label="XIRR" className={styles.numeric}>
                {fund.figures.xirrPercent === null ? (
                  <span className={shared.muted}>-</span>
                ) : (
                  <SignedPercent value={fund.figures.xirrPercent} />
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default FundsTable;
