"use client";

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
          <div className={shared.panelHead}>
            <h3 className={shared.panelTitle}>
              {groupLabel(group.key, period)}
            </h3>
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
          </div>
          <div className={styles.wrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Stock</th>
                  {period !== "day" ? <th scope="col">Date</th> : null}
                  <th scope="col" className={styles.numeric}>
                    Qty
                  </th>
                  <th scope="col" className={styles.numeric}>
                    Price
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
                    P&amp;L %
                  </th>
                </tr>
              </thead>
              <tbody>
                {group.rows.map(({ holdingId, symbol, lot }) => (
                  <tr key={lot.id}>
                    <td>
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
                    </td>
                    {period !== "day" ? (
                      <td>{formatDateOnly(lot.date)}</td>
                    ) : null}
                    <td className={styles.numeric}>
                      {formatShares(lot.quantity)}
                    </td>
                    <td className={styles.numeric}>
                      <Money paise={lot.price} />
                    </td>
                    <td className={styles.numeric}>
                      <Money paise={lot.figures.invested} />
                    </td>
                    <td className={styles.numeric}>
                      <Money paise={lot.figures.currentValue} />
                    </td>
                    <td className={styles.numeric}>
                      <SignedMoney paise={lot.figures.pnl} />
                    </td>
                    <td className={styles.numeric}>
                      <SignedPercent value={lot.figures.pnlPercent} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
};

export default PurchaseGroups;
