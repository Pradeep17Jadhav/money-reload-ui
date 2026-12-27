"use client";

import { useMemo } from "react";
import { BarChart } from "uireload/components/bar-chart";
import { PieChart } from "uireload/components/pie-chart";
import { PATHS } from "@/constants/path";
import { formatMonthOnly, humaniseEnumValue } from "@/helpers/dates";
import { formatPaise } from "@/helpers/money";
import OverviewPanel from "./OverviewPanel";
import { largestShares, shortMoney } from "./overviewHelpers";
import { UNLISTED_CARD_SPENDING } from "./useMoneyHistory";
import type { MonthOfMoney } from "./useMoneyHistory";

import styles from "./Overview.module.css";

type Props = { history: MonthOfMoney[] | null; isLoading: boolean; error: string | null };

/** Income beside expenses, month by month. */
export const CashFlowPanel = ({ history, isLoading, error }: Props) => {
  const series = useMemo(
    () => [
      {
        label: "Income",
        color: "var(--chart-1)",
        values: (history ?? []).map(({ income }) => income),
      },
      {
        label: "Expenses",
        color: "var(--chart-2)",
        values: (history ?? []).map(({ expense }) => expense),
      },
    ],
    [history],
  );
  const labels = useMemo(
    () => (history ?? []).map(({ month }) => formatMonthOnly(month).slice(0, 3)),
    [history],
  );

  return (
    <OverviewPanel
      title="Income and expenses"
      href={PATHS.TRANSACTIONS}
      className={styles.cashFlow}
      isLoading={isLoading}
      error={error}
      empty={
        !history?.some(({ income, expense }) => income > 0 || expense > 0) &&
        "Add income and expenses to compare your months here."
      }
      testId="overview-cash-flow"
    >
      <BarChart
        label={`Income and expenses of the last ${labels.length} months`}
        labels={labels}
        series={series}
        height={240}
        maxBarSize={24}
        locale="en-IN"
        formatValue={(value, place) => (place === "axis" ? shortMoney(value) : formatPaise(value))}
      />
    </OverviewPanel>
  );
};

/** What this month's money went to. */
export const SpendingPanel = ({ history, isLoading, error }: Props) => {
  const month = history?.at(-1);
  const shares = useMemo(
    () =>
      largestShares(
        Object.entries(month?.byCategory ?? {}).map(([id, value]) => ({
          id,
          label: id === UNLISTED_CARD_SPENDING ? "Card bills, no details" : humaniseEnumValue(id),
          value,
        })),
      ),
    [month],
  );

  return (
    <OverviewPanel
      title="Spending this month"
      href={PATHS.EXPENSES}
      className={styles.spending}
      isLoading={isLoading}
      error={error}
      empty={shares.length === 0 && "Nothing spent yet this month."}
      testId="overview-spending"
    >
      <PieChart
        label="Spending this month by category"
        items={shares}
        size={160}
        legend="bottom"
        center={<b className={styles.center}>{shortMoney(month?.expense ?? 0)}</b>}
        formatValue={(value) => formatPaise(value)}
      />
    </OverviewPanel>
  );
};
