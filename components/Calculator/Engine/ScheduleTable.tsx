"use client";

import { useState } from "react";
import { ActionButton } from "@/components/Elements";
import { useCurrency } from "@/contexts/currency";
import { formatValue } from "./format";
import type { TableSpec } from "./types";

import styles from "@/components/Calculator/Growth/Growth.module.css";

const PREVIEW_ROWS = 8;

/** The schedule behind an engine chart, previewing the first rows with a show-all toggle. */
const ScheduleTable = ({ spec }: { spec: TableSpec }) => {
  const { formatAmount } = useCurrency();
  const [showAll, setShowAll] = useState(false);
  if (!spec.rows.length) return null;

  const visible = showAll ? spec.rows : spec.rows.slice(0, PREVIEW_ROWS);

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">{spec.rowHeader}</th>
            {spec.columns.map((column) => (
              <th key={column.key} scope="col">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              {spec.columns.map((column) => (
                <td
                  key={column.key}
                  className={
                    column.key === spec.emphasise ? styles.value : undefined
                  }
                >
                  {formatValue(
                    row[column.key],
                    column.format ?? "money",
                    formatAmount,
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {spec.rows.length > PREVIEW_ROWS && (
        <ActionButton
          variant="outline"
          size="sm"
          onClick={() => setShowAll((current) => !current)}
          className={styles.toggle}
        >
          {showAll ? "Show fewer rows" : `Show all ${spec.rows.length} rows`}
        </ActionButton>
      )}
    </div>
  );
};

export default ScheduleTable;
