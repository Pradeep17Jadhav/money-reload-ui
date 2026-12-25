"use client";

import PanelHead from "@/components/Common/PanelHead/PanelHead";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@/components/Elements";
import { useMemo, useState } from "react";
import Link from "next/link";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import {
  Money,
  SignedMoney,
  SignedPercent,
  formatShares,
} from "@/components/Stocks/Figures";
import { formatDateOnly, formatMonthOnly } from "@/helpers/dates";
import { groupPurchases } from "@/sdk/finance/stocks";
import type { PurchasePeriod } from "@/sdk/finance/stocks";
import type { StockHolding } from "@/types/StockTypes";

import shared from "../Stocks.module.css";
import styles from "./PurchaseGroups.module.css";

const PERIOD_OPTIONS = [
  { value: "year", label: "By year" },
  { value: "month", label: "By month" },
  { value: "day", label: "By date" },
];

const groupLabel = (key: string, period: PurchasePeriod) =>
  period === "year"
    ? key
    : period === "month"
      ? formatMonthOnly(key)
      : formatDateOnly(key);

type Props = {
  holdings: StockHolding[];
};

/** Every purchase grouped by when it was made, with what that batch is worth today. */
const PurchaseGroups = ({ holdings }: Props) => {
  const [period, setPeriod] = useState<PurchasePeriod>("year");
  const groups = useMemo(
    () => groupPurchases(holdings, period),
    [holdings, period],
  );

  return (
    <div className={shared.stack}>
      <SegmentedTabs
        options={PERIOD_OPTIONS}
        value={period}
        onChange={(value) => setPeriod(value as PurchasePeriod)}
        align="start"
        ariaLabel="Group purchases"
      />
      {groups.map((group) => (
        <section
          key={group.key}
          className={shared.panel}
          data-testid="purchase-group"
        >
          <PanelHead as="h3" title={<>{groupLabel(group.key, period)}</>}>
            <p className={styles.totals}>
              <span>
                Invested <Money paise={group.invested} />
              </span>
              <span>
                Now <Money paise={group.currentValue} />
              </span>
              <span>
                <SignedMoney paise={group.pnl} />{" "}
                <SignedPercent value={group.pnlPercent} />
              </span>
            </p>
          </PanelHead>
          <div className={styles.wrapper}>
            <Table plain className={styles.table}>
              <TableHead>
                <TableRow>
                  <TableCell as="th" scope="col">
                    Stock
                  </TableCell>
                  {period !== "day" ? (
                    <TableCell as="th" scope="col">
                      Date
                    </TableCell>
                  ) : null}
                  <TableCell as="th" scope="col" className={styles.numeric}>
                    Qty
                  </TableCell>
                  <TableCell as="th" scope="col" className={styles.numeric}>
                    Price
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
                    P&amp;L %
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {group.rows.map(({ holdingId, symbol, lot }) => (
                  <TableRow key={lot.id}>
                    <TableCell>
                      <Link
                        href={`/stocks/${holdingId}`}
                        className={shared.symbolLink}
                      >
                        <span className={shared.symbol}>{symbol}</span>
                      </Link>
                      {lot.isIPO ? (
                        <span className={shared.exchangeTag}>IPO</span>
                      ) : null}
                      {lot.isGift ? (
                        <span className={shared.exchangeTag}>Gift</span>
                      ) : null}
                    </TableCell>
                    {period !== "day" ? (
                      <TableCell>{formatDateOnly(lot.date)}</TableCell>
                    ) : null}
                    <TableCell className={styles.numeric}>
                      {formatShares(lot.quantity)}
                    </TableCell>
                    <TableCell className={styles.numeric}>
                      <Money paise={lot.price} />
                    </TableCell>
                    <TableCell className={styles.numeric}>
                      <Money paise={lot.figures.invested} />
                    </TableCell>
                    <TableCell className={styles.numeric}>
                      <Money paise={lot.figures.currentValue} />
                    </TableCell>
                    <TableCell className={styles.numeric}>
                      <SignedMoney paise={lot.figures.pnl} />
                    </TableCell>
                    <TableCell className={styles.numeric}>
                      <SignedPercent value={lot.figures.pnlPercent} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      ))}
    </div>
  );
};

export default PurchaseGroups;
