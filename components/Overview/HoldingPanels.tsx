"use client";

import { useMemo } from "react";
import Link from "next/link";
import { BarList } from "uireload/components/bar-list";
import { Meter } from "uireload/components/meter";
import { PieChart } from "uireload/components/pie-chart";
import FactGrid from "@/components/Common/FactGrid/FactGrid";
import { useInvestmentOverview } from "@/components/Investments/useInvestmentOverview";
import { useLoanTotals } from "@/components/Loans/useLoanTotals";
import { recurringTotals } from "@/components/Recurring/recurringHelpers";
import { SignedMoney } from "@/components/Stocks/Figures";
import { PATHS } from "@/constants/path";
import { formatDateOnly, formatMonthOnly, humaniseEnumValue } from "@/helpers/dates";
import { formatPaise } from "@/helpers/money";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { NO_FILTERS, useRecordSummary } from "@/hooks/Finance/useRecordSummary";
import { getPortfolioOverview } from "@/services/finance/portfolio";
import {
  getCardBillsSummary,
  getCardsSummary,
  getGoalsSummary,
  listGoals,
} from "@/services/finance/records";
import { listRecurringItems } from "@/services/finance/recurring";
import type { Goal, RecurringItem } from "@/types/FinanceTypes";
import OverviewPanel from "./OverviewPanel";
import { largestShares, shortMoney } from "./overviewHelpers";

import styles from "./Overview.module.css";

/** Every holding by kind, at today's value: deposits and plans, PF, gold, and stocks and funds. */
export const InvestmentsPanel = () => {
  const { totals, byType, assets, monthlyContribution, isLoading } = useInvestmentOverview();
  const portfolio = useCachedRequest("overview.portfolio", getPortfolioOverview);
  const shares = useMemo(
    () =>
      largestShares([
        ...[...byType].map(([type, kind]) => ({
          id: type as string,
          label: type.length <= 3 ? type.toUpperCase() : humaniseEnumValue(type),
          value: kind.totalCurrentValue,
        })),
        ...assets.map(({ id, label, value }) => ({ id, label, value })),
        ...(portfolio.data?.byAsset ?? []).map(({ key, label, currentValue }) => ({
          id: `portfolio:${key}`,
          label,
          value: currentValue,
        })),
      ]),
    [assets, byType, portfolio.data],
  );
  const invested =
    totals.totalInvested +
    (portfolio.data?.invested ?? 0) +
    assets.reduce((sum, asset) => sum + asset.invested, 0);
  const value =
    totals.totalCurrentValue +
    (portfolio.data?.currentValue ?? 0) +
    assets.reduce((sum, asset) => sum + asset.value, 0);

  return (
    <OverviewPanel
      title="Investments"
      href={PATHS.INVESTMENTS}
      isLoading={isLoading || portfolio.isLoading}
      error={portfolio.error}
      empty={shares.length === 0 && "Your deposits, PF, gold, stocks and funds will show here."}
      testId="overview-investments"
    >
      <PieChart
        label="Investments by kind, at current value"
        items={shares}
        size={160}
        legend="bottom"
        center={<b className={styles.center}>{shortMoney(value)}</b>}
        formatValue={(amount) => formatPaise(amount)}
      />
      <FactGrid
        facts={[
          { label: "Invested", value: formatPaise(invested) },
          { label: "Gain or loss", value: <SignedMoney paise={value - invested} /> },
          { label: "Goes in each month", value: formatPaise(monthlyContribution) },
        ]}
      />
    </OverviewPanel>
  );
};

export const LoansPanel = () => {
  const loans = useLoanTotals();

  return (
    <OverviewPanel
      title="Loans"
      href={PATHS.LOANS}
      isLoading={loans.isLoading && loans.totalLoans === 0}
      error={loans.error}
      empty={loans.totalLoans === 0 && "You are not tracking a loan."}
      testId="overview-loans"
    >
      <FactGrid
        size="lg"
        facts={[
          { label: "Still owed", value: formatPaise(loans.totalOwed) },
          { label: "EMI each month", value: formatPaise(loans.totalEmi) },
          {
            label: "Borrowed",
            value: formatPaise(loans.totalPrincipal),
            note: loans.unresolved > 0 ? `${loans.unresolved} could not be read` : undefined,
          },
        ]}
      />
      <Meter
        label="Loans closed"
        value={loans.closedLoans}
        max={loans.totalLoans}
        size="sm"
        formatValue={(value) => `${value} of ${loans.totalLoans}`}
      />
    </OverviewPanel>
  );
};

export const CardsPanel = ({ month }: { month: string }) => {
  const billQuery = useMemo(() => ({ month }), [month]);
  const cards = useRecordSummary("cards.summary", getCardsSummary, NO_FILTERS);
  const bills = useRecordSummary("cardBills.summary", getCardBillsSummary, billQuery);
  const unpaid = (cards.summary?.byCard ?? []).filter((card) => card.outstandingAmount > 0);

  return (
    <OverviewPanel
      title="Cards"
      href={PATHS.CREDIT_CARDS}
      isLoading={cards.isLoading || bills.isLoading}
      error={cards.error ?? bills.error}
      empty={!cards.summary?.totalCards && "Your credit and debit cards will show here."}
      testId="overview-cards"
    >
      <FactGrid
        size="lg"
        facts={[
          {
            label: "Unpaid bills",
            value: formatPaise(cards.summary?.totalOutstanding ?? null),
            note: cards.summary?.totalOverdue
              ? `${formatPaise(cards.summary.totalOverdue)} overdue`
              : undefined,
          },
          {
            label: "Bills paid",
            value: formatPaise(bills.summary?.totalPaid ?? null),
            note: formatMonthOnly(month),
          },
        ]}
      />
      {unpaid.length > 0 ? (
        <BarList
          label="Unpaid bills by card"
          items={unpaid.map((card) => ({
            id: card.cardId,
            label: card.title,
            value: card.outstandingAmount,
          }))}
          formatValue={(value) => formatPaise(value)}
          limit={4}
          size="sm"
        />
      ) : (
        <p className={styles.empty}>No card bill is waiting.</p>
      )}
    </OverviewPanel>
  );
};

export const GoalsPanel = () => {
  const { summary, isLoading, error } = useRecordSummary(
    "goals.summary",
    getGoalsSummary,
    NO_FILTERS,
  );
  const goals = useCachedList<Goal>("overview.goals", (request) =>
    listGoals(request, { limit: 100 }),
  );
  const open = goals.items
    .filter(({ status }) => status === "active")
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate))
    .slice(0, 3);

  return (
    <OverviewPanel
      title="Goals"
      href={PATHS.GOALS}
      className={styles.half}
      isLoading={isLoading || goals.loading}
      error={error ?? goals.error}
      empty={!summary?.totalGoals && "Set a goal to follow it here."}
      testId="overview-goals"
    >
      <FactGrid
        size="lg"
        facts={[
          {
            label: "Saved",
            value: formatPaise(summary?.totalCurrentAmount ?? null),
            note: `${summary?.overallProgressPercent ?? 0}% of ${formatPaise(summary?.totalTargetAmount ?? null)}`,
          },
          {
            label: "Achieved",
            value: `${summary?.achievedGoals ?? 0} of ${summary?.totalGoals ?? 0}`,
          },
        ]}
      />
      {open.map((goal) => (
        <Meter
          key={goal.id}
          label={goal.title}
          value={Math.min(goal.progressPercent, 100)}
          size="sm"
          formatValue={() => `${goal.progressPercent}%`}
          caption={`${formatPaise(goal.remainingAmount)} to go by ${formatDateOnly(goal.targetDate)}`}
        />
      ))}
    </OverviewPanel>
  );
};

/** What the items that come back cost, with the subscriptions among them. */
export const RecurringPanel = () => {
  const { items, loading, error } = useCachedList<RecurringItem>(
    "recurringItems",
    listRecurringItems,
  );
  const all = recurringTotals(items);
  const subscriptions = recurringTotals(items.filter(({ tagId }) => tagId === "subscriptions"));
  const largest = largestShares(
    items
      .filter(({ status }) => status === "active")
      .map((item) => ({
        id: item.id,
        label: item.title,
        value: recurringTotals([item]).monthly,
      })),
  );

  return (
    <OverviewPanel
      title="Recurring items"
      href={PATHS.RECURRING_ITEMS}
      className={styles.half}
      isLoading={loading}
      error={error}
      empty={items.length === 0 && "Add your rent, bills and subscriptions to see what they cost."}
      testId="overview-recurring"
    >
      <FactGrid
        size="lg"
        facts={[
          {
            label: "Per month",
            value: formatPaise(all.monthly),
            note:
              all.variable > 0
                ? `${all.active} active, ${all.variable} with a changing amount`
                : `${all.active} active`,
          },
          {
            label: "Subscriptions",
            value: formatPaise(subscriptions.monthly),
            note: (
              <Link href={PATHS.SUBSCRIPTIONS} className={styles.noteLink}>
                {subscriptions.active} active
              </Link>
            ),
          },
        ]}
      />
      {largest.length > 0 && (
        <BarList
          label="Cost per month"
          items={largest.map(({ id, label, value }) => ({ id, label, value }))}
          formatValue={(value) => formatPaise(value)}
          order="none"
          size="sm"
        />
      )}
    </OverviewPanel>
  );
};
