"use client";

import { useState } from "react";
import HandCoinIcon from "uireload/icons/HandCoinOutlined";
import ReceiptIcon from "uireload/icons/ReceiptLongOutlined";
import UmbrellaIcon from "uireload/icons/UmbrellaOutlined";
import AddButton from "@/components/Common/AddButton/AddButton";
import HeroPanel from "@/components/Common/HeroPanel/HeroPanel";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import { LinkCard } from "@/components/Elements";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import BonusDialog from "@/components/Salary/BonusDialog";
import JobPanel from "@/components/Salary/JobPanel";
import RevisionDialog from "@/components/Salary/RevisionDialog";
import SalaryDialog from "@/components/Salary/SalaryDialog";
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
import { formatDateOnly, todayAsDateOnly } from "@/helpers/dates";
import { formatPaise } from "@/helpers/money";
import { usePendingDelete } from "@/hooks/Common/usePendingDelete";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { financialYearOf, nextFinancialYear } from "@/sdk/finance/salary";
import {
  carrySalaryForward,
  deleteSalary,
  deleteSalaryBonus,
  deleteSalaryRevision,
  getSalaries,
} from "@/services/finance/salaries";
import type { Salary, SalaryBonus, SalaryRevision } from "@/types/SalaryTypes";

import styles from "@/components/Salary/Salary.module.css";

type OpenDialog =
  | { kind: "salary"; salary: Salary | null }
  | { kind: "revision"; salary: Salary; revision: SalaryRevision | null; from: string }
  | { kind: "bonus"; salary: Salary; bonus: SalaryBonus | null };

type PendingDelete = { title: string; message: string; run: () => Promise<unknown> };

/** `/salary`: what each job pays in a financial year, with its changes, PF and bonuses. */
const SalaryPage = () => {
  const { authorisedRequest } = useAuth();
  const { data, isLoading, error, refetch } = useCachedRequest("salaries", getSalaries);
  const thisYear = financialYearOf(todayAsDateOnly());
  const [chosenYear, setChosenYear] = useState<string | null>(null);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isCarrying, setIsCarrying] = useState(false);

  const years = data?.years ?? [];
  const totals =
    years.find(({ financialYear }) => financialYear === (chosenYear ?? thisYear)) ?? years[0];
  const jobs = (data?.items ?? []).filter(
    ({ financialYear }) => financialYear === totals?.financialYear,
  );
  const isThisYear = totals?.financialYear === thisYear;

  const saved = (salary: Salary) => {
    setDialog(null);
    setActionError(null);
    setChosenYear(salary.financialYear);
    refetch();
  };

  const deletion = usePendingDelete<PendingDelete>(async ({ run }) => {
    setActionError(null);
    try {
      await run();
      refetch();
    } catch (thrown) {
      setActionError(getAuthErrorCopy(thrown).banner);
    }
  });

  const carryForward = async (salary: Salary) => {
    setIsCarrying(true);
    setActionError(null);
    try {
      saved((await carrySalaryForward(authorisedRequest, salary.id)).salary);
    } catch (thrown) {
      setActionError(getAuthErrorCopy(thrown).banner);
    } finally {
      setIsCarrying(false);
    }
  };

  const addSalary = () => setDialog({ kind: "salary", salary: null });

  return (
    <WorkspacePage
      title="Salary"
      subtitle="Your pay from April to March, with every change, deduction and bonus in the year."
      actions={<AddButton onClick={addSalary}>Add salary</AddButton>}
    >
      <div className={styles.page}>
        {(error || actionError) && <ErrorBanner>{actionError ?? error}</ErrorBanner>}
        {isLoading ? (
          <LoadingState label="Loading your salary" />
        ) : !totals ? (
          !error && (
            <EmptyState
              icon={<HandCoinIcon size="1.5rem" />}
              title="No salary yet"
              message="Add your monthly pay once. Your provident fund and income tax are worked out from it."
              action={<AddButton onClick={addSalary}>Add salary</AddButton>}
              testId="salary-empty"
            />
          )
        ) : (
          <>
            {years.length > 1 && (
              <SegmentedTabs
                align="start"
                ariaLabel="Financial year"
                onChange={setChosenYear}
                options={years.map(({ financialYear }) => ({
                  value: financialYear,
                  label: financialYear,
                }))}
                value={totals.financialYear}
              />
            )}
            <HeroPanel
              testId="salary-hero"
              label={`Take-home in ${totals.financialYear}`}
              value={formatPaise(totals.year.takeHome)}
              caption={
                isThisYear
                  ? `${formatPaise(totals.toDate.takeHome)} so far. The rest counts on the salary staying as it is.`
                  : undefined
              }
              items={[
                { label: "Salary", value: formatPaise(totals.year.gross) },
                { label: "Bonuses", value: formatPaise(totals.year.bonus) },
                {
                  label: "PF, both shares",
                  value: formatPaise(
                    totals.year.employeePf + totals.year.voluntaryPf + totals.year.employerPf,
                  ),
                },
                { label: "To pension", value: formatPaise(totals.year.employerPension) },
              ]}
            />
            {jobs.map((salary) => (
              <JobPanel
                key={salary.id}
                salary={salary}
                isBusy={isCarrying}
                hasNextYear={(data?.items ?? []).some(
                  ({ employer, financialYear }) =>
                    employer === salary.employer &&
                    financialYear === nextFinancialYear(salary.financialYear),
                )}
                onEdit={() => setDialog({ kind: "salary", salary })}
                onCarryForward={() => void carryForward(salary)}
                onDelete={() =>
                  deletion.ask({
                    title: "Delete salary",
                    message: `The ${salary.financialYear} salary from ${salary.employer} will be removed, with its changes and bonuses. Your provident fund is worked out again without it.`,
                    run: () => deleteSalary(authorisedRequest, salary.id),
                  })
                }
                onChangeSalary={({ revision, from }) =>
                  setDialog({ kind: "revision", salary, revision, from })
                }
                onDeleteRevision={(revision) =>
                  deletion.ask({
                    title: "Delete salary change",
                    message: `The salary before ${formatDateOnly(revision.effectiveFrom)} will go on from that day.`,
                    run: () => deleteSalaryRevision(authorisedRequest, salary.id, revision.id),
                  })
                }
                onBonus={(bonus) => setDialog({ kind: "bonus", salary, bonus })}
                onDeleteBonus={(bonus) =>
                  deletion.ask({
                    title: "Delete bonus",
                    message: `The bonus of ${formatPaise(bonus.amount)} will be removed.`,
                    run: () => deleteSalaryBonus(authorisedRequest, salary.id, bonus.id),
                  })
                }
              />
            ))}
            <nav className={styles.links} aria-label="Worked out from this salary">
              <LinkCard
                href={`/income-tax-calculator?salary=${totals.financialYear}`}
                icon={<ReceiptIcon />}
                title="Income tax on this year"
                description="Opens the calculator with this salary and its bonuses"
              />
              <LinkCard
                href={PATHS.PROVIDENT_FUND}
                icon={<UmbrellaIcon />}
                title="Provident fund"
                description="The balance these contributions build up"
              />
            </nav>
          </>
        )}
      </div>

      {dialog?.kind === "salary" && (
        <SalaryDialog
          salary={dialog.salary}
          financialYear={totals?.financialYear ?? thisYear}
          onClose={() => setDialog(null)}
          onSaved={saved}
        />
      )}
      {dialog?.kind === "revision" && (
        <RevisionDialog {...dialog} onClose={() => setDialog(null)} onSaved={saved} />
      )}
      {dialog?.kind === "bonus" && (
        <BonusDialog {...dialog} onClose={() => setDialog(null)} onSaved={saved} />
      )}
      <ConfirmDialog
        open={deletion.isOpen}
        title={deletion.pending?.title ?? ""}
        message={deletion.pending?.message}
        busy={deletion.isDeleting}
        onCancel={deletion.cancel}
        onConfirm={() => void deletion.confirm()}
      />
    </WorkspacePage>
  );
};

const SalaryRoutePage = () => (
  <RequireAuth>
    <SalaryPage />
  </RequireAuth>
);

export default SalaryRoutePage;
