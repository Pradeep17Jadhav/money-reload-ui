"use client";

import { ReactNode, useState } from "react";
import classnames from "classnames";

import { ActionButton } from "@/components/Elements";
import styles from "./Growth.module.css";

export type ScheduleColumn<Row> = {
  key: string;
  label: string;
  render: (row: Row) => ReactNode;
  /** `gain` colours the cell as profit; `value` sets it in bold. */
  tone?: "gain" | "loss" | "value";
};

type Props<Row> = {
  rows: Row[];
  /** The first, row-header column, e.g. "Year 3". */
  periodLabel?: string;
  period: (row: Row) => ReactNode;
  columns: ScheduleColumn<Row>[];
  rowKey: (row: Row, index: number) => string | number;
  /** Rows shown before "Show all". */
  previewRows?: number;
  /** Noun for the toggle: "Show all 25 years". */
  unit?: string;
};

/**
 * A period-by-period schedule with a show-all toggle for long ones. The growth table and
 * every quick calculator's table are this component with different columns.
 */
const ScheduleTable = <Row,>({
  rows,
  periodLabel = "Period",
  period,
  columns,
  rowKey,
  previewRows = 8,
  unit = "years",
}: Props<Row>) => {
  const [showAll, setShowAll] = useState(false);

  if (!rows.length) return null;

  const visible = showAll ? rows : rows.slice(0, previewRows);

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">{periodLabel}</th>
            {columns.map((column) => (
              <th key={column.key} scope="col">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.map((row, index) => (
            <tr key={rowKey(row, index)}>
              <th scope="row">{period(row)}</th>
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={classnames({
                    [styles.gain]: column.tone === "gain",
                    [styles.loss]: column.tone === "loss",
                    [styles.value]: column.tone === "value",
                  })}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > previewRows && (
        <ActionButton
          variant="outline"
          size="sm"
          onClick={() => setShowAll((current) => !current)}
          className={styles.toggle}
        >
          {showAll ? `Show fewer ${unit}` : `Show all ${rows.length} ${unit}`}
        </ActionButton>
      )}
    </div>
  );
};

export default ScheduleTable;
