"use client";

import { useCallback, useMemo, useState } from "react";
import classnames from "classnames";
import {
  LinkCard,
  SectionHeader, ActionButton, Avatar, Spinner } from "@/components/Elements";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import SessionPending from "@/components/SessionPending/SessionPending";
import { useAuth } from "@/contexts/authContext";
import { getInitials } from "@/helpers/initials";
import { getCountryName } from "@/helpers/countries";
import { formatPaise } from "@/helpers/money";
import {
  formatMonthOnly,
  formatTimestamp,
  humaniseEnumValue,
  todayAsMonth,
} from "@/helpers/dates";
import { NO_FILTERS, useRecordSummary } from "@/hooks/Finance/useRecordSummary";
import EditProfileDialog from "@/components/Profile/EditProfileDialog/EditProfileDialog";
import ChangePasswordDialog from "@/components/Profile/ChangePasswordDialog/ChangePasswordDialog";
import TelegramPanel from "@/components/Profile/TelegramPanel/TelegramPanel";
import CurrencySelector from "@/components/CurrencySelector/CurrencySelector";
import ThemeToggle from "@/components/ThemeToggle/ThemeToggle";
import { useLoanTotals } from "@/components/Loans/useLoanTotals";
import type { LoanTotals } from "@/components/Loans/useLoanTotals";
import type { ExpenseTotals } from "@/components/Expenses/ExpenseConfig";
import { useExpenseTotals } from "@/components/Expenses/useExpenseTotals";
import { useInvestmentOverview } from "@/components/Investments/useInvestmentOverview";
import type { InvestmentTotals } from "@/components/Investments/InvestmentsConfig";
import {
  getCardBillsSummary,
  getCardsSummary,
  getGoalsSummary,
  getIncomesSummary,
} from "@/services/finance/records";
import { APP_NAV_PAGES, PATHS } from "@/constants/path";
import { WorkspacePage } from "@/components/Workspace";
import { MetricPanel } from "uireload";
import HeroPanel from "@/components/Common/HeroPanel/HeroPanel";
import type {
  CardBillsSummary,
  CardsSummary,
  GoalsSummary,
  IncomesSummary,
  ListQuery,
} from "@/types/FinanceTypes";

import styles from "./Profile.module.css";

type OverviewState = {
  /**
   * The loans overview, summed in the browser rather than read from the API's aggregate.
   *
   * A loan imported from a saved calculation stores no principal and no EMI, so the server
   * total omits every one of them. Summing the loans here — each import resolved against its
   * calculation first — is what puts them back in.
   */
  loans: LoanTotals | null;
  /** Income and expenses are scoped to the month in progress, not to all history. */
  incomes: IncomesSummary | null;
  /**
   * The same total as on the expenses page. The API's own summary leaves out the loan
   * instalments, which store no amount, and so made the balance too high.
   */
  expenses: ExpenseTotals | null;
  goals: GoalsSummary | null;
  investments: InvestmentTotals | null;
  monthlyContribution: number;
  cardBills: CardBillsSummary | null;
  cards: CardsSummary | null;
};

/** The record pages the overview links to, in order. */
const QUICK_LINKS: string[] = [
  PATHS.EXPENSES,
  PATHS.INCOME,
  PATHS.LOANS,
  PATHS.INVESTMENTS,
  PATHS.GOALS,
  PATHS.CREDIT_CARDS,
  PATHS.RECURRING_ITEMS,
  PATHS.TRANSACTIONS,
];

type Tile = ReturnType<typeof TILES>[number];

const tileTestId = (tile: Tile) =>
  `profile-tile-${tile.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

const TILES: (overview: OverviewState) => {
  label: string;
  value: string;
  sub?: string;
  tone?: "positive" | "negative";
}[] = (overview) => {
  const month = formatMonthOnly(todayAsMonth());
  const totalIncome = overview.incomes?.totalIncome ?? 0;
  const totalExpense = overview.expenses?.totalExpense ?? 0;
  // Both are already integer paise, so the balance stays exact.
  const balance = totalIncome - totalExpense;

  return [
    {
      label: "Total income",
      value: formatPaise(overview.incomes ? totalIncome : null),
      sub: overview.incomes
        ? `${month} · ${overview.incomes.recordCount} entries`
        : month,
    },
    {
      label: "Total expenses",
      value: formatPaise(overview.expenses ? totalExpense : null),
      sub: overview.expenses
        ? [
            month,
            `${overview.expenses.recordCount} entries`,
            overview.expenses.unresolved > 0
              ? `${overview.expenses.unresolved} could not be read`
              : undefined,
          ]
            .filter(Boolean)
            .join(" · ")
        : month,
    },
    {
      label: "Current balance",
      value:
        overview.incomes && overview.expenses
          ? formatPaise(balance)
          : formatPaise(null),
      // Only meaningful when both sides of the subtraction exist.
      sub:
        overview.incomes && overview.expenses
          ? balance >= 0
            ? `more in than out in ${month}`
            : `more out than in in ${month}`
          : undefined,
      tone: balance < 0 ? "negative" : "positive",
    },
    {
      label: "Total borrowed",
      value: overview.loans
        ? formatPaise(overview.loans.totalPrincipal)
        : formatPaise(null),
      sub: overview.loans
        ? [
            `${overview.loans.activeLoans} active of ${overview.loans.totalLoans}`,
            // Said when there is something to say: an import that could not be read is
            // missing from the total, and a total quietly short of the real one is worse
            // than one that admits it.
            overview.loans.unresolved > 0
              ? `${overview.loans.unresolved} could not be read`
              : undefined,
          ]
            .filter(Boolean)
            .join(" · ")
        : undefined,
    },
    {
      label: "Invested this month",
      value: overview.investments
        ? formatPaise(overview.monthlyContribution)
        : formatPaise(null),
      sub: `${month} contributions`,
    },
    {
      label: "Total investment",
      value: overview.investments
        ? formatPaise(overview.investments.totalInvested)
        : formatPaise(null),
      sub: overview.investments
        ? `${overview.investments.recordCount} holding${overview.investments.recordCount === 1 ? "" : "s"}`
        : undefined,
    },
    {
      label: "Monthly EMI",
      value: overview.loans
        ? formatPaise(overview.loans.totalEmi)
        : formatPaise(null),
      sub: overview.loans
        ? `across all active loans, in ${month}`
        : "across all active loans",
    },
    {
      label: "Credit card bills",
      value: overview.cardBills
        ? formatPaise(overview.cardBills.totalPaid)
        : formatPaise(null),
      sub: `paid in ${month}`,
    },
    {
      label: "Goal progress",
      value: overview.goals ? `${overview.goals.overallProgressPercent}%` : "-",
      sub: overview.goals
        ? `${overview.goals.achievedGoals} of ${overview.goals.totalGoals} achieved`
        : undefined,
    },
    {
      label: "Pending dues",
      value: overview.cards
        ? formatPaise(overview.cards.totalOutstanding)
        : formatPaise(null),
      sub: "credit card bills still unpaid",
    },
  ];
};

/**
 * The account page.
 *
 * The overview is assembled client-side from the summary endpoints,
 * because the API offers no combined dashboard route. Income, expenses, monthly contributions
 * and paid card bills describe the month in progress; borrowed and invested totals describe the
 * whole collection. Current balance is a plain subtraction of two paise integers: income as
 * the server returned it, and expenses as the expenses page adds them up.
 *
 * There are no cross-resource links in this API: an expense cannot be attached
 * to a goal, so goal progress comes from each goal's own `currentAmount`.
 */
const ProfilePage = () => {
  const { user, status, refreshUser } = useAuth();

  const currentMonth = useMemo(() => todayAsMonth(), []);
  const monthQuery = useMemo<{ from: string; to: string }>(() => {
    const [year, number] = currentMonth.split("-");
    const lastDay = new Date(Number(year), Number(number), 0).getDate();

    return {
      from: `${currentMonth}-01`,
      to: `${currentMonth}-${String(lastDay).padStart(2, "0")}`,
    };
  }, [currentMonth]);
  const billQuery = useMemo<ListQuery>(
    () => ({ month: currentMonth }),
    [currentMonth],
  );

  const loans = useLoanTotals();
  const incomes = useRecordSummary("income.summary", getIncomesSummary, monthQuery);
  const expenses = useExpenseTotals(0, monthQuery.from, monthQuery.to);
  const goals = useRecordSummary("goals.summary", getGoalsSummary, NO_FILTERS);
  const investments = useInvestmentOverview();
  const cardBills = useRecordSummary("cardBills.summary", getCardBillsSummary, billQuery);
  const cards = useRecordSummary("cards.summary", getCardsSummary, NO_FILTERS);

  const isLoading =
    loans.isLoading ||
    incomes.isLoading ||
    expenses.isLoading ||
    goals.isLoading ||
    investments.isLoading ||
    cardBills.isLoading ||
    cards.isLoading;

  const overview = useMemo<OverviewState>(
    () => ({
      // Null while unread, so the tiles show a dash rather than a confident zero that
      // would then be corrected a moment later.
      loans: loans.isLoading && loans.totalLoans === 0 ? null : loans,
      incomes: incomes.summary,
      // A failed read is a dash, unless there are earlier expenses still to show.
      expenses:
        expenses.error !== null && expenses.recordCount === 0 ? null : expenses,
      goals: goals.summary,
      investments: investments.isLoading ? null : investments.totals,
      monthlyContribution: investments.monthlyContribution,
      cardBills: cardBills.summary,
      cards: cards.summary,
    }),
    [
      cardBills.summary,
      cards.summary,
      expenses,
      goals.summary,
      incomes.summary,
      investments.isLoading,
      investments.monthlyContribution,
      investments.totals,
      loans,
    ],
  );

  const tiles = useMemo(() => TILES(overview), [overview]);
  const initials = getInitials(user?.firstName ?? "", user?.lastName ?? "");
  const memberSince = formatTimestamp(user?.createdAt);

  const sections = QUICK_LINKS.map((to) =>
    APP_NAV_PAGES.find((page) => page.to === to),
  ).filter((page): page is NonNullable<typeof page> => Boolean(page));
  const [balanceTile, incomeTile, expenseTile, ...restTiles] = [
    tiles[2],
    tiles[0],
    tiles[1],
    ...tiles.slice(3),
  ];

  const [openDialog, setOpenDialog] = useState<"edit" | "password" | null>(
    null,
  );
  const closeDialog = useCallback(() => setOpenDialog(null), []);
  const openEdit = useCallback(() => setOpenDialog("edit"), []);
  const openPassword = useCallback(() => setOpenDialog("password"), []);

  return (
    <RequireAuth>
      {status === "initialising" || !user ? (
        <SessionPending label="Loading your profile" />
      ) : (
        <WorkspacePage
          title={`Hi, ${user.firstName}`}
          subtitle={`Your money at a glance for ${formatMonthOnly(currentMonth)}.`}
          className={styles.container}
        >
          <section className={styles.section} aria-label="Financial overview">
            {isLoading ? (
              <div
                className={styles.overviewLoading}
                role="status"
                aria-live="polite"
              >
                <Spinner size={28} label="Loading your financial overview" />
              </div>
            ) : (
              <div data-testid="profile-overview" className={styles.overview}>
                <HeroPanel
                  caption={balanceTile.sub}
                  className={styles.hero}
                  items={[incomeTile, expenseTile].map((tile) => ({
                    label: tile.label,
                    value: (
                      <span data-testid={tileTestId(tile)}>
                        {tile.value}
                        {tile.sub ? (
                          <small className={styles.heroStatSub}>
                            {tile.sub}
                          </small>
                        ) : null}
                      </span>
                    ),
                  }))}
                  label={balanceTile.label}
                  testId={tileTestId(balanceTile)}
                  value={balanceTile.value}
                />

                <div className={styles.grid}>
                  {restTiles.map((tile) => (
                    <MetricPanel
                      caption={tile.sub}
                      classNames={{
                        caption: styles.tileSub,
                        label: styles.tileLabel,
                        value: classnames(styles.tileValue, {
                          [styles.positive]:
                            tile.tone === "positive" && tile.value !== "-",
                          [styles.negative]: tile.tone === "negative",
                        }),
                      }}
                      data-testid={tileTestId(tile)}
                      key={tile.label}
                      label={tile.label}
                      labelAs="span"
                      size="sm"
                      value={tile.value}
                    />
                  ))}
                </div>
              </div>
            )}
            <p className={styles.sectionSubtitle}>
              Income, expenses, monthly EMI and card payments describe{" "}
              {formatMonthOnly(currentMonth)}. Borrowed and invested totals
              cover every record you have not deleted.
            </p>
          </section>

          <section className={styles.section}>
            <SectionHeader size="sm" title="Jump to" />
            <div className={styles.links}>
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <LinkCard
                    className={styles.link}
                    classNames={{
                      arrow: styles.linkArrow,
                      body: styles.linkBody,
                      copy: styles.linkText,
                      description: styles.linkHint,
                      title: styles.linkLabel,
                    }}
                    description={section.tooltip}
                    href={section.to}
                    icon={<Icon />}
                    key={section.to}
                    title={section.label}
                  />
                );
              })}
            </div>
          </section>

          <section className={styles.section}>
            <SectionHeader size="sm" title="Appearance" />
            <ThemeToggle appearance="segmented" />
          </section>

          <section className={styles.section}>
            <SectionHeader size="sm" title="Currency" />
            <div data-testid="profile-currency">
              <CurrencySelector />
            </div>
            <p className={styles.sectionSubtitle}>
              Used by the calculators. Your own records stay in rupees.
            </p>
          </section>

          <section className={styles.section}>
            <SectionHeader size="sm" title="Account" />
            <div className={styles.identity} data-testid="profile-identity">
              <div className={styles.identityMain}>
                <Avatar
                  className={styles.avatar}
                  size={64}
                  style={{ fontSize: 24 }}
                >
                  {initials}
                </Avatar>
                <div className={styles.identityText}>
                  <div className={styles.identityName}>
                    {user.firstName} {user.lastName}
                  </div>
                  <div className={styles.identityMeta}>
                    {user.email} · @{user.username}
                  </div>
                  <div className={styles.identityMeta}>
                    {getCountryName(user.country) || user.country} ·{" "}
                    {humaniseEnumValue(user.gender)}
                  </div>
                  <div className={styles.identityMeta}>
                    Member since {memberSince}
                  </div>
                </div>
              </div>

              <div className={styles.identityActions}>
                <ActionButton
                  variant="outline"
                  onClick={openEdit}
                  data-testid="profile-edit"
                >
                  Edit profile
                </ActionButton>
                <ActionButton
                  variant="outline"
                  onClick={openPassword}
                  data-testid="profile-change-password"
                >
                  Change password
                </ActionButton>
              </div>
            </div>
          </section>

          <TelegramPanel />

          <EditProfileDialog
            open={openDialog === "edit"}
            user={user}
            onClose={closeDialog}
            onSaved={refreshUser}
          />
          <ChangePasswordDialog
            open={openDialog === "password"}
            onClose={closeDialog}
          />
        </WorkspacePage>
      )}
    </RequireAuth>
  );
};

export default ProfilePage;
