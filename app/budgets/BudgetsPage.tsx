"use client";

import { useMemo, useState } from "react";
import { BarChart } from "uireload/components/bar-chart";
import { BarList } from "uireload/components/bar-list";
import GaugeIcon from "uireload/icons/GaugeOutlined";
import BudgetDialog from "@/components/Budgets/BudgetDialog";
import { BudgetMeters } from "@/components/Budgets/BudgetMeters";
import EntryList from "@/components/Common/EntryList/EntryList";
import HeroPanel from "@/components/Common/HeroPanel/HeroPanel";
import PanelHead from "@/components/Common/PanelHead/PanelHead";
import { ActionButton, MonthField } from "@/components/Elements";
import { shortMoney, spendingLabel } from "@/components/Overview/overviewHelpers";
import { useMoneyHistory } from "@/components/Overview/useMoneyHistory";
import type { MonthOfMoney } from "@/components/Overview/useMoneyHistory";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import {
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatMonthOnly, todayAsDateOnly } from "@/helpers/dates";
import { formatPaise } from "@/helpers/money";
import { usePendingDelete } from "@/hooks/Common/usePendingDelete";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { averageSpending, budgetFor, budgetProgress, daysLeftIn } from "@/sdk/finance/budget";
import { deleteBudget, listBudgets } from "@/services/finance/budgets";
import type { Budget } from "@/types/BudgetTypes";

import shared from "@/components/Stocks/Stocks.module.css";

/** How many months the chart compares. */
const MONTHS = 6;
/** How many months before the shown one the suggested limits are averaged over. */
const AVERAGED = 3;

const limitOf = ({ limits, total }: Budget) =>
  total ?? limits.reduce((sum, { amount }) => sum + amount, 0);

type MonthProps = { budget: Budget; budgets: Budget[]; history: MonthOfMoney[]; today: string };

/** One month against its budget, with the months before it. */
const BudgetMonth = ({ budget, budgets, history, today }: MonthProps) => {
  const shown = history[history.length - 1];
  const progress = budgetProgress(budget, shown);
  const days = daysLeftIn(shown.month, today);
  const outside = progress.unplanned.reduce((sum, { spent }) => sum + spent, 0);
  const isOver = progress.left < 0;
  const past = history.flatMap((month) => {
    const plan = budgetFor(budgets, month.month);
    return plan ? [{ month: month.month, ...budgetProgress(plan, month) }] : [];
  });

  return (
    <>
      <HeroPanel
        testId="budget-hero"
        label={isOver ? "Over the budget by" : days > 0 ? "Left to spend" : "Left over"}
        value={formatPaise(Math.abs(progress.left))}
        caption={
          days > 0 && !isOver
            ? `${formatPaise(Math.floor(progress.left / days))} a day for ${days === 1 ? "the last day" : `the ${days} days left`}`
            : formatMonthOnly(shown.month)
        }
        items={[
          { label: "Budget", value: formatPaise(progress.limit) },
          { label: "Spent", value: formatPaise(progress.spent) },
          ...(budget.total === null && outside > 0
            ? [{ label: "Spent without a limit", value: formatPaise(outside) }]
            : []),
        ]}
      />
      <div className={shared.grid2}>
        {progress.rows.length > 0 && (
          <section className={shared.panel} data-testid="budget-rows">
            <PanelHead title="By category" />
            <BudgetMeters rows={progress.rows} />
          </section>
        )}
        {progress.unplanned.length > 0 && (
          <section className={shared.panel} data-testid="budget-unplanned">
            <PanelHead
              title="Without a limit"
              hint={budget.total === null ? "Not in the budget" : "Counts in the total"}
            />
            <BarList
              label="Spending without a limit"
              items={progress.unplanned.map(({ category, spent }) => ({
                id: category,
                label: spendingLabel(category),
                value: spent,
              }))}
              formatValue={(value) => formatPaise(value)}
              size="sm"
            />
          </section>
        )}
      </div>
      {past.length > 1 && (
        <section className={shared.panel}>
          <PanelHead title="Budget and spending" />
          <BarChart
            label={`Budget and spending of ${past.length} months`}
            labels={past.map(({ month }) => formatMonthOnly(month).slice(0, 3))}
            series={[
              { label: "Budget", color: "var(--chart-1)", values: past.map(({ limit }) => limit) },
              { label: "Spent", color: "var(--chart-2)", values: past.map(({ spent }) => spent) },
            ]}
            height={240}
            maxBarSize={24}
            locale="en-IN"
            formatValue={(value, place) =>
              place === "axis" ? shortMoney(value) : formatPaise(value)
            }
          />
        </section>
      )}
    </>
  );
};

/** `/budgets`: monthly limits by category, against what the expenses add up to. */
const BudgetsPage = () => {
  const { authorisedRequest } = useAuth();
  const today = todayAsDateOnly();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [editing, setEditing] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const { data, isLoading, error, refetch, setData } = useCachedRequest("budgets", listBudgets);
  const money = useMoneyHistory(month, MONTHS);

  const budgets = data?.items ?? [];
  const budget = budgetFor(budgets, month);
  const averages = useMemo(
    () => averageSpending((money.history ?? []).slice(-AVERAGED - 1, -1)),
    [money.history],
  );

  const deletion = usePendingDelete<Budget>(async (pending) => {
    setActionError(null);
    try {
      await deleteBudget(authorisedRequest, pending.month);
      refetch();
    } catch (thrown) {
      setActionError(getAuthErrorCopy(thrown).banner);
    }
  });

  const problem = actionError ?? error ?? money.error;
  const edit = () => setEditing(month);

  return (
    <WorkspacePage
      title="Budgets"
      subtitle="What you mean to spend each month, and how much of it is left."
      actions={
        budget ? (
          <ActionButton variant="solid" onClick={edit}>
            Change budget
          </ActionButton>
        ) : undefined
      }
    >
      <div className={shared.stack}>
        {problem && <ErrorBanner>{problem}</ErrorBanner>}
        <div className={shared.toolbar}>
          <MonthField
            label="Month"
            size="sm"
            value={month}
            onValueChange={(next) => next && setMonth(next)}
          />
        </div>
        {money.unresolved > 0 && (
          <p className={shared.muted} role="note">
            {money.unresolved} loan instalments could not be read, so they are not in the spending.
          </p>
        )}
        {isLoading || (budget && money.isLoading) ? (
          <LoadingState label="Loading your budget" />
        ) : budget && money.history ? (
          <BudgetMonth budget={budget} budgets={budgets} history={money.history} today={today} />
        ) : data && !budget ? (
          <EmptyState
            icon={<GaugeIcon size="1.5rem" />}
            title={`No budget for ${formatMonthOnly(month)}`}
            message="Set a limit for the categories you want to watch. Your expenses count against it by themselves."
            action={
              <ActionButton variant="solid" onClick={edit}>
                Set a budget
              </ActionButton>
            }
            testId="budget-empty"
          />
        ) : null}
        {budgets.length > 0 && (
          <section className={shared.panel}>
            <PanelHead title="Your budgets" />
            <EntryList
              testId="budget-list"
              entries={budgets.map((item) => ({
                id: item.month,
                title: `From ${formatMonthOnly(item.month)}`,
                detail: `${item.limits.length} ${item.limits.length === 1 ? "category" : "categories"}${item.month === budget?.month ? `, used in ${formatMonthOnly(month)}` : ""}`,
                value: formatPaise(limitOf(item)),
                name: `budget from ${formatMonthOnly(item.month)}`,
                onEdit: () => setEditing(item.month),
                onDelete: () => deletion.ask(item),
              }))}
            />
            <p className={shared.muted}>
              A budget holds every month until the next one starts. Credit card bills are left out:
              what you bought with the card is counted instead.
            </p>
          </section>
        )}
      </div>

      {editing && (
        <BudgetDialog
          month={editing}
          budget={budgetFor(budgets, editing)}
          averages={averages}
          onClose={() => setEditing(null)}
          onSaved={(list) => {
            setData(list);
            setEditing(null);
          }}
        />
      )}
      <ConfirmDialog
        open={deletion.isOpen}
        title="Delete budget"
        message={`Months from ${formatMonthOnly(deletion.pending?.month)} go back to the budget before it, if there is one.`}
        busy={deletion.isDeleting}
        onCancel={deletion.cancel}
        onConfirm={() => void deletion.confirm()}
      />
    </WorkspacePage>
  );
};

const BudgetsRoutePage = () => (
  <RequireAuth>
    <BudgetsPage />
  </RequireAuth>
);

export default BudgetsRoutePage;
