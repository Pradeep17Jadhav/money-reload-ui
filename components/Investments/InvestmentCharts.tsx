"use client";

import { BarChart } from "uireload/components/bar-chart";
import { PieChart } from "uireload/components/pie-chart";
import { formatChartPaise } from "@/components/Charts/chartMoney";
import PanelHead from "@/components/Common/PanelHead/PanelHead";
import { largestShares, shortMoney } from "@/components/Overview/overviewHelpers";
import InvestmentHistoryPanel from "./InvestmentHistory/InvestmentHistoryPanel";
import { sumOfKinds } from "./useInvestmentOverview";
import type { InvestmentKind } from "./useInvestmentOverview";
import type { Investment } from "@/types/FinanceTypes";

import shared from "@/components/Stocks/Stocks.module.css";

type Props = {
  /** The kinds that count, the largest first. A stable array. */
  kinds: InvestmentKind[];
  holdings: Investment[];
};

/** The chosen investments over time, how they split, and what each kind has made. */
const InvestmentCharts = ({ kinds, holdings }: Props) => {
  const { value } = sumOfKinds(kinds);

  return (
    <>
      <InvestmentHistoryPanel kinds={kinds} holdings={holdings} />
      {kinds.length > 1 && (
        <div className={shared.grid2}>
          <section className={shared.panel} data-testid="investment-split">
            <PanelHead title="Where it is" hint="Worth now" />
            <PieChart
              label="Investments by kind, at what they are worth now"
              items={largestShares(kinds)}
              center={<b>{shortMoney(value)}</b>}
              formatValue={(amount, share) => `${shortMoney(amount)}, ${Math.round(share * 100)}%`}
            />
          </section>
          <section className={shared.panel} data-testid="investment-gains">
            <PanelHead title="Put in and worth now" hint="By kind" />
            <BarChart
              orientation="horizontal"
              label="What was put into each kind, and what it is worth now"
              labels={kinds.map(({ label }) => label)}
              series={[
                {
                  label: "Put in",
                  color: "var(--chart-2)",
                  values: kinds.map(({ invested }) => invested),
                },
                {
                  label: "Worth now",
                  color: "var(--chart-1)",
                  values: kinds.map((kind) => kind.value),
                },
              ]}
              formatValue={formatChartPaise}
            />
          </section>
        </div>
      )}
    </>
  );
};

export default InvestmentCharts;
