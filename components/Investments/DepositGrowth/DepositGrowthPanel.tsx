"use client";

import classnames from "classnames";
import { useMemo } from "react";
import { LineChart } from "uireload/components/line-chart";
import { formatChartPaise } from "@/components/Charts/chartMoney";
import PanelHead from "@/components/Common/PanelHead/PanelHead";
import type { Investment } from "@/types/FinanceTypes";
import { depositGrowth } from "./depositGrowth";

import shared from "@/components/Stocks/Stocks.module.css";
import styles from "./DepositGrowthPanel.module.css";

/** How the active deposits have grown, and what they come to if they are held to the end. */
const DepositGrowthPanel = ({ deposits }: { deposits: Investment[] }) => {
  const growth = useMemo(() => depositGrowth(deposits), [deposits]);
  const labels = useMemo(() => growth?.dates.map((date) => new Date(date)) ?? [], [growth]);
  if (growth === null || labels.length < 2) return null;

  return (
    <section className={classnames(shared.panel, styles.panel)} data-testid="deposit-growth">
      <PanelHead title="Growth to maturity" hint="Active deposits together" />
      <LineChart
        curve="straight"
        label="Worth of your deposits from the first start to the last maturity"
        labels={labels}
        series={[
          {
            label: "Worth so far",
            color: "var(--chart-1)",
            type: "area",
            values: growth.soFar,
          },
          {
            label: "If held to maturity",
            color: "var(--chart-1)",
            dashed: true,
            values: growth.ahead,
          },
          {
            label: "Put in",
            color: "var(--foreground-caption)",
            values: growth.invested,
          },
        ]}
        formatValue={formatChartPaise}
        locale="en-IN"
        timeZone="UTC"
      />
      <p className={shared.muted}>A deposit that has matured stays at what it paid out.</p>
    </section>
  );
};

export default DepositGrowthPanel;
