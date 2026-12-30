"use client";

import HeroPanel from "@/components/Common/HeroPanel/HeroPanel";
import { LinkCard, SectionHeader } from "@/components/Elements";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import SessionPending from "@/components/SessionPending/SessionPending";
import { WorkspacePage } from "@/components/Workspace";
import { APP_NAV_PAGES, PATHS } from "@/constants/path";
import { useAuth } from "@/contexts/authContext";
import { formatMonthOnly, todayAsDateOnly } from "@/helpers/dates";
import { formatPaise } from "@/helpers/money";
import {
  CardsPanel,
  GoalsPanel,
  InvestmentsPanel,
  LoansPanel,
  RecurringPanel,
} from "./HoldingPanels";
import { CashFlowPanel, SpendingPanel } from "./MoneyPanels";
import { BudgetPanel, NetWorthPanel } from "./PlanPanels";
import TasksPanel from "./TasksPanel";
import { useMoneyHistory } from "./useMoneyHistory";

import styles from "./Overview.module.css";

/** How many months the income and expenses chart compares. */
const MONTHS = 6;

/** The pages that have no panel of their own. */
const MORE_PAGES = (
  [
    PATHS.PORTFOLIO,
    PATHS.STOCKS,
    PATHS.MUTUAL_FUNDS,
    PATHS.FD,
    PATHS.RD,
    PATHS.PROVIDENT_FUND,
    PATHS.GOLD,
    PATHS.DEBIT_CARDS,
    PATHS.BANK_ACCOUNTS,
    PATHS.MERCHANTS,
    PATHS.CONTACTS,
    PATHS.INCOME,
    PATHS.SALARY,
  ] as string[]
).flatMap((to) => APP_NAV_PAGES.filter((page) => page.to === to));

/**
 * Every feature at a glance. Each panel reads its own data, so a slow or failing one does not
 * hold up the rest, and opens the page it sums up. Nothing is changed here, but the net worth of
 * the month is kept for its history.
 */
const Overview = ({ firstName }: { firstName: string }) => {
  const today = todayAsDateOnly();
  const month = today.slice(0, 7);
  const money = useMoneyHistory(month, MONTHS);
  // A dash while it is unread, or when it could not be: never a zero that is not true.
  const now = money.history?.at(-1);
  const balance = now ? now.income - now.expense : null;

  return (
    <WorkspacePage
      title={`Hi, ${firstName}`}
      subtitle={`Your money at a glance for ${formatMonthOnly(month)}.`}
    >
      <div className={styles.grid} data-testid="overview">
        <HeroPanel
          className={styles.hero}
          label="Left this month"
          testId="overview-balance"
          value={formatPaise(balance)}
          caption={
            money.unresolved > 0
              ? `${money.unresolved} loan instalments could not be read`
              : "Income minus expenses"
          }
          items={[
            { label: "Income", value: formatPaise(now?.income ?? null) },
            { label: "Expenses", value: formatPaise(now?.expense ?? null) },
          ]}
        />
        <TasksPanel today={today} />
        <CashFlowPanel {...money} />
        <SpendingPanel {...money} />
        <InvestmentsPanel />
        <div className={styles.stack}>
          <CardsPanel month={month} />
          <LoansPanel />
        </div>
        <NetWorthPanel />
        <BudgetPanel {...money} />
        <GoalsPanel />
        <RecurringPanel />
      </div>

      <section className={styles.more} aria-label="More pages">
        <SectionHeader size="sm" title="More" />
        <div className={styles.links}>
          {MORE_PAGES.map(({ to, label, tooltip, icon: Icon }) => (
            <LinkCard
              key={to}
              href={to}
              title={label}
              description={tooltip}
              icon={<Icon />}
              className={styles.link}
              classNames={{
                arrow: styles.linkArrow,
                body: styles.linkBody,
                copy: styles.linkText,
                description: styles.linkHint,
                title: styles.linkLabel,
              }}
            />
          ))}
        </div>
      </section>
    </WorkspacePage>
  );
};

const OverviewPage = () => {
  const { user, status } = useAuth();

  return (
    <RequireAuth>
      {status === "initialising" || !user ? (
        <SessionPending label="Loading your overview" />
      ) : (
        <Overview firstName={user.firstName} />
      )}
    </RequireAuth>
  );
};

export default OverviewPage;
