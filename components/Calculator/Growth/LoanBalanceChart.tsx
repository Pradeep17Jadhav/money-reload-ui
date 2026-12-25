"use client";

import { BarChart } from "uireload/components/bar-chart";
import { useCurrency } from "@/contexts/currency";
import type { AmortisationRow } from "@/types/Loan/LoanTypes";
import { compactNumber } from "./chartFormat";

import styles from "./Growth.module.css";

type Props = {
  /** The yearly rows of the amortisation schedule (prepayments and edits included). */
  rows: AmortisationRow[];
};

/**
 * The loan year by year: what each year's payments went to (principal vs interest, as
 * stacked bars) and the balance still owed (a line). Read straight off the schedule, so
 * prepayments and manual edits show up here the moment they are made.
 */
const LoanBalanceChart = ({ rows }: Props) => {
  const { formatAmount } = useCurrency();
  if (!rows.length) return null;

  const formatValue = (value: number, place: string) =>
    place === "axis" ? compactNumber(value) : formatAmount(value, 0);

  return (
    <figure className={styles.chart} data-testid="loan-balance-chart">
      <BarChart
        formatValue={formatValue}
        label="Payments and balance by year"
        labels={rows.map((row) => String(row.year))}
        rightAxis={{ min: 0, title: "Balance", formatValue }}
        series={[
          {
            label: "Principal",
            color: "var(--chart-1)",
            values: rows.map((row) =>
              Math.round(row.principalPaid + row.prepayments),
            ),
          },
          {
            label: "Interest",
            color: "var(--chart-3)",
            values: rows.map((row) => Math.round(row.interestPaid)),
          },
          {
            label: "Balance",
            type: "line",
            axis: "right",
            color: "var(--chart-2)",
            values: rows.map((row) => Math.round(row.balance)),
          },
        ]}
        stacked
        valueTitle="Paid in the year"
      />
    </figure>
  );
};

export default LoanBalanceChart;
