"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { LineChart } from "uireload/components/line-chart";
import UmbrellaIcon from "uireload/icons/UmbrellaOutlined";
import AddButton from "@/components/Common/AddButton/AddButton";
import MoreOptions from "@/components/Common/AppDialog/MoreOptions";
import EntryList from "@/components/Common/EntryList/EntryList";
import FactGrid from "@/components/Common/FactGrid/FactGrid";
import HeroPanel from "@/components/Common/HeroPanel/HeroPanel";
import PanelHead from "@/components/Common/PanelHead/PanelHead";
import { ActionButton } from "@/components/Elements";
import PfBalanceDialog from "@/components/ProvidentFund/PfBalanceDialog";
import { PfMonthTable, PfYearTable } from "@/components/ProvidentFund/PfTables";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import {
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";
import { PATHS } from "@/constants/path";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly, formatMonthOnly } from "@/helpers/dates";
import { formatPaise, formatPaiseCompact, formatPercent } from "@/helpers/money";
import { usePendingDelete } from "@/hooks/Common/usePendingDelete";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { financialYearRange } from "@/sdk/finance/salary";
import { deletePfBalance, getPfAccount } from "@/services/finance/providentFund";
import type { PfAccount, PfBalance } from "@/types/ProvidentFundTypes";

import shared from "@/components/Stocks/Stocks.module.css";
import styles from "@/components/ProvidentFund/PfTables.module.css";

const Account = ({ account }: { account: PfAccount }) => {
  const { summary, monthly, yearEnd, rate, years, months } = account;
  const history = useMemo(() => [...months].reverse(), [months]);
  const yearEndDay = financialYearRange(rate.financialYear).to;

  return (
    <>
      <HeroPanel
        testId="pf-hero"
        label="PF balance"
        value={formatPaise(summary.total)}
        caption={
          <>
            Up to {formatMonthOnly(summary.upTo)}
            {summary.pendingInterest > 0 &&
              `, with ${formatPaise(summary.pendingInterest)} of this year's interest, which is added in March`}
          </>
        }
        items={[
          { label: "Employee share", value: formatPaise(summary.employee) },
          { label: "Employer share", value: formatPaise(summary.employer) },
          { label: "Interest worked out", value: formatPaise(summary.interest) },
          { label: "Pension paid in (EPS)", value: formatPaise(summary.pension) },
        ]}
      />

      <div className={shared.grid2}>
        <section className={shared.panel}>
          <PanelHead title="Goes in this month" />
          {monthly ? (
            <FactGrid
              testId="pf-monthly"
              facts={[
                {
                  label: "Employee",
                  value: formatPaise(monthly.employee + monthly.voluntary),
                  note:
                    monthly.voluntary > 0
                      ? `${formatPaise(monthly.voluntary)} of it voluntary`
                      : undefined,
                },
                { label: "Employer", value: formatPaise(monthly.employer) },
                { label: "Pension", value: formatPaise(monthly.pension) },
              ]}
            />
          ) : (
            <p className={shared.muted}>
              No salary with PF is saved for this month.{" "}
              <Link href={PATHS.SALARY} className={styles.link}>
                Open your salary
              </Link>
            </p>
          )}
        </section>
        <section className={shared.panel}>
          <PanelHead title={`By ${formatDateOnly(yearEndDay)}`} />
          <FactGrid
            facts={[
              { label: "PF balance", value: formatPaise(yearEnd.total) },
              {
                label: `Interest of ${rate.financialYear}`,
                value: formatPaise(yearEnd.year?.interest ?? 0),
                note: `At ${formatPercent(rate.percent)}${rate.isNotified ? "" : ", last known rate"}`,
              },
              { label: "Pension paid in", value: formatPaise(yearEnd.pension) },
            ]}
          />
          <p className={shared.muted}>If your salary stays as it is saved.</p>
        </section>
      </div>

      {history.length > 1 && (
        <section className={shared.panel}>
          <PanelHead title="Balance over time" />
          <LineChart
            type="area"
            stacked
            min={0}
            label="Provident fund balance by month"
            labels={history.map(({ month }) => formatMonthOnly(month))}
            series={[
              {
                id: "balance",
                label: "PF balance",
                color: "var(--chart-1)",
                values: history.map(({ balance }) => balance),
              },
              {
                id: "pension",
                label: "Pension paid in",
                color: "var(--chart-3)",
                values: history.map(({ pensionBalance }) => pensionBalance),
              },
            ]}
            formatValue={(value, place) =>
              place === "axis" ? formatPaiseCompact(value) : formatPaise(value)
            }
          />
        </section>
      )}

      {years.length > 0 && (
        <section className={shared.panel}>
          <PanelHead title="Year by year" />
          <PfYearTable years={years} />
          {years.some(({ isRateNotified }) => !isRateNotified) && (
            <p className={shared.muted}>
              * The rate of this year is not notified yet, so the nearest known rate is used.
            </p>
          )}
          <MoreOptions label="Month by month">
            <PfMonthTable months={months} />
          </MoreOptions>
        </section>
      )}
    </>
  );
};

/** `/provident-fund`: the PF account, built from the saved salaries and passbook balances. */
const ProvidentFundPage = () => {
  const { authorisedRequest } = useAuth();
  const { data, isLoading, error, refetch, setData } = useCachedRequest(
    "providentFund",
    getPfAccount,
  );
  const [dialog, setDialog] = useState<{ balance: PfBalance | null } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const deletion = usePendingDelete<PfBalance>(async (balance) => {
    setActionError(null);
    try {
      await deletePfBalance(authorisedRequest, balance.id);
      refetch();
    } catch (thrown) {
      setActionError(getAuthErrorCopy(thrown).banner);
    }
  });

  const isEmpty = data !== null && !data.hasSalary && data.balances.length === 0;
  const addBalance = () => setDialog({ balance: null });

  return (
    <WorkspacePage
      title="Provident Fund"
      subtitle="Your PF account, from the contributions in your salary and the balance in your passbook."
      actions={<AddButton onClick={addBalance}>Add balance</AddButton>}
    >
      <div className={shared.stack}>
        {(error || actionError) && <ErrorBanner>{actionError ?? error}</ErrorBanner>}
        {isLoading ? (
          <LoadingState label="Working out your provident fund" />
        ) : isEmpty ? (
          <EmptyState
            icon={<UmbrellaIcon size="1.5rem" />}
            title="No provident fund yet"
            message="Add your salary with its PF deduction, and the balance your passbook shows today."
            action={
              <>
                <ActionButton as={Link} href={PATHS.SALARY} variant="outline">
                  Open salary
                </ActionButton>
                <AddButton onClick={addBalance}>Add balance</AddButton>
              </>
            }
            testId="pf-empty"
          />
        ) : data ? (
          <>
            <Account account={data} />
            <section className={shared.panel}>
              <PanelHead title="Passbook balances" />
              {data.balances.length === 0 ? (
                <p className={shared.muted}>
                  The account starts with your first saved salary. Had PF before it? Add the balance
                  your passbook shows on any day.
                </p>
              ) : (
                <EntryList
                  testId="pf-balances"
                  entries={data.balances.map((balance) => ({
                    id: balance.id,
                    title: formatDateOnly(balance.asOf),
                    detail: `Employee ${formatPaise(balance.employee)} · Employer ${formatPaise(balance.employer)} · Pension ${formatPaise(balance.pension)}${balance.notes ? ` · ${balance.notes}` : ""}`,
                    value: formatPaise(balance.employee + balance.employer),
                    name: `balance of ${formatDateOnly(balance.asOf)}`,
                    onEdit: () => setDialog({ balance }),
                    onDelete: () => deletion.ask(balance),
                  }))}
                />
              )}
              <p className={shared.muted}>
                A passbook balance replaces what was worked out before its day. Interest is counted
                on each month&apos;s opening balance and added on 31 March. The pension part earns
                no interest and cannot be withdrawn as a balance, so it is kept out of the total.
                Your passbook is the official figure.
              </p>
            </section>
          </>
        ) : null}
      </div>

      {dialog && (
        <PfBalanceDialog
          balance={dialog.balance}
          onClose={() => setDialog(null)}
          onSaved={(account) => {
            setData(account);
            setDialog(null);
          }}
        />
      )}
      <ConfirmDialog
        open={deletion.isOpen}
        title="Delete PF balance"
        message="The account is worked out again without this balance."
        busy={deletion.isDeleting}
        onCancel={deletion.cancel}
        onConfirm={() => void deletion.confirm()}
      />
    </WorkspacePage>
  );
};

const ProvidentFundRoutePage = () => (
  <RequireAuth>
    <ProvidentFundPage />
  </RequireAuth>
);

export default ProvidentFundRoutePage;
