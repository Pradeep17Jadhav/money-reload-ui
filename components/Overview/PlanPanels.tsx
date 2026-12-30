"use client";

import { BudgetMeter, BudgetMeters } from "@/components/Budgets/BudgetMeters";
import FactGrid from "@/components/Common/FactGrid/FactGrid";
import { useNetWorth } from "@/components/NetWorth/useNetWorth";
import { PATHS } from "@/constants/path";
import { formatMonthOnly } from "@/helpers/dates";
import { formatPaise } from "@/helpers/money";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { budgetFor, budgetProgress } from "@/sdk/finance/budget";
import { listBudgets } from "@/services/finance/budgets";
import OverviewPanel from "./OverviewPanel";
import type { MonthOfMoney } from "./useMoneyHistory";

import styles from "./Overview.module.css";

/** How many categories the panel names, the closest to their limits. */
const CLOSEST = 3;

type BudgetProps = { history: MonthOfMoney[] | null; isLoading: boolean; error: string | null };

/** This month against its budget. */
export const BudgetPanel = ({ history, isLoading, error }: BudgetProps) => {
  const budgets = useCachedRequest("budgets", listBudgets);
  const month = history?.at(-1);
  const budget = month && budgetFor(budgets.data?.items ?? [], month.month);
  const progress = budget && budgetProgress(budget, month);

  return (
    <OverviewPanel
      title="Budget"
      href={PATHS.BUDGETS}
      className={styles.half}
      isLoading={isLoading || budgets.isLoading}
      error={error ?? budgets.error}
      empty={!progress && "Set a monthly limit to see how much of it is left."}
      testId="overview-budget"
    >
      {progress && (
        <>
          <BudgetMeter label="This month" size="md" {...progress} />
          <BudgetMeters rows={progress.rows.slice(0, CLOSEST)} />
        </>
      )}
    </OverviewPanel>
  );
};

/** What is owned less what is owed. */
export const NetWorthPanel = () => {
  const { net, totalAssets, totalDebts, previous, isLoading, error } = useNetWorth();

  return (
    <OverviewPanel
      title="Net worth"
      href={PATHS.NET_WORTH}
      className={styles.half}
      isLoading={isLoading}
      error={error}
      empty={totalAssets === 0 && totalDebts === 0 && "What you own and owe will add up here."}
      testId="overview-net-worth"
    >
      <FactGrid
        size="lg"
        facts={[
          {
            label: "Net worth",
            value: formatPaise(net),
            note: previous
              ? `${formatPaise(previous.net)} in ${formatMonthOnly(previous.month)}`
              : undefined,
          },
          { label: "You own", value: formatPaise(totalAssets) },
          { label: "You owe", value: formatPaise(totalDebts) },
        ]}
      />
    </OverviewPanel>
  );
};
