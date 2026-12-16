"use client";

import { useCurrency } from "@/contexts/currency";
import type { GrowthRow } from "@/sdk/finance/growth";
import ScheduleTable from "./ScheduleTable";

type Props = {
  rows: GrowthRow[];
  investedLabel: string;
  gainLabel: string;
  valueLabel: string;
};

const yearLabel = (row: GrowthRow) =>
  row.months % 12 === 0
    ? `Year ${row.months / 12}`
    : `${Math.floor(row.months / 12)}y ${Math.round(row.months % 12)}m`;

/** The schedule behind the growth chart, one row per year. */
const GrowthTable = ({ rows, investedLabel, gainLabel, valueLabel }: Props) => {
  const { formatAmount } = useCurrency();

  return (
    <ScheduleTable
      rows={rows}
      period={yearLabel}
      rowKey={(row) => row.year}
      columns={[
        {
          key: "invested",
          label: investedLabel,
          render: (row) => formatAmount(row.invested, 0),
        },
        {
          key: "gain",
          label: gainLabel,
          render: (row) => formatAmount(row.gain, 0),
          tone: "gain",
        },
        {
          key: "value",
          label: valueLabel,
          render: (row) => formatAmount(row.value, 0),
          tone: "value",
        },
      ]}
    />
  );
};

export default GrowthTable;
