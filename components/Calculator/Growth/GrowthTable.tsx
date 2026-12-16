"use client";

import { useState } from "react";
import Button from "@mui/material/Button";
import { useCurrency } from "@/contexts/currency";
import type { GrowthRow } from "@/sdk/finance/growth";

import styles from "./Growth.module.css";

type Props = {
  rows: GrowthRow[];
  investedLabel: string;
  gainLabel: string;
  valueLabel: string;
};

const PREVIEW_ROWS = 8;

const yearLabel = (row: GrowthRow) =>
  row.months % 12 === 0
    ? `Year ${row.months / 12}`
    : `${Math.floor(row.months / 12)}y ${Math.round(row.months % 12)}m`;

/** The schedule behind the chart, one row per year, with a show-all toggle for long ones. */
const GrowthTable = ({ rows, investedLabel, gainLabel, valueLabel }: Props) => {
  const { formatAmount } = useCurrency();
  const [showAll, setShowAll] = useState(false);

  if (!rows.length) return null;

  const visible = showAll ? rows : rows.slice(0, PREVIEW_ROWS);

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Period</th>
            <th scope="col">{investedLabel}</th>
            <th scope="col">{gainLabel}</th>
            <th scope="col">{valueLabel}</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((row) => (
            <tr key={row.year}>
              <th scope="row">{yearLabel(row)}</th>
              <td>{formatAmount(row.invested, 0)}</td>
              <td className={styles.gain}>{formatAmount(row.gain, 0)}</td>
              <td className={styles.value}>{formatAmount(row.value, 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > PREVIEW_ROWS && (
        <Button
          variant="outlined"
          size="small"
          onClick={() => setShowAll((current) => !current)}
          className={styles.toggle}
        >
          {showAll ? "Show fewer years" : `Show all ${rows.length} years`}
        </Button>
      )}
    </div>
  );
};

export default GrowthTable;
