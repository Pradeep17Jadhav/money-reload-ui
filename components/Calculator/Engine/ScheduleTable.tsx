"use client";

import SharedScheduleTable from "@/components/Calculator/Growth/ScheduleTable";
import { useCurrency } from "@/contexts/currency";
import { formatValue } from "./format";
import type { TableSpec } from "./types";

/** The schedule behind an engine chart. */
const ScheduleTable = ({ spec }: { spec: TableSpec }) => {
  const { formatAmount } = useCurrency();

  return (
    <SharedScheduleTable<TableSpec["rows"][number]>
      rows={spec.rows}
      period={(row) => row.label}
      periodLabel={spec.rowHeader}
      rowKey={(row) => String(row.label)}
      columns={spec.columns.map((column) => ({
        key: column.key,
        label: column.label,
        render: (row) =>
          formatValue(row[column.key], column.format ?? "money", formatAmount),
        tone: column.key === spec.emphasise ? "value" : undefined,
      }))}
      unit="rows"
    />
  );
};

export default ScheduleTable;
