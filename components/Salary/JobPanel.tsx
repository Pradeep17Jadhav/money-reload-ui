"use client";

import { BarList } from "uireload/components/bar-list";
import AddIcon from "uireload/icons/Add";
import ArrowRightIcon from "uireload/icons/ArrowRight";
import DeleteOutlinedIcon from "uireload/icons/DeleteOutlined";
import EditOutlinedIcon from "uireload/icons/EditOutlined";
import EntryList from "@/components/Common/EntryList/EntryList";
import FactGrid from "@/components/Common/FactGrid/FactGrid";
import MoreOptions from "@/components/Common/AppDialog/MoreOptions";
import PanelHead from "@/components/Common/PanelHead/PanelHead";
import {
  ActionButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@/components/Elements";
import SummaryList from "@/components/Summary/SummaryList/SummaryList";
import type { SummaryEntry } from "@/components/Summary/SummaryList/SummaryList";
import { SignedPercent } from "@/components/Stocks/Figures";
import { BONUS_TYPE_LABELS, SALARY_COMPONENT_LABELS } from "@/constants/salary";
import { formatDateOnly, formatMonthOnly, todayAsMonth } from "@/helpers/dates";
import { formatPaise } from "@/helpers/money";
import { nextFinancialYear } from "@/sdk/finance/salary";
import type { Salary, SalaryBonus, SalaryFigures, SalaryRevision } from "@/types/SalaryTypes";

import shared from "@/components/Stocks/Stocks.module.css";
import styles from "./Salary.module.css";

type Props = {
  salary: Salary;
  /** Whether next year already has a salary from this employer. */
  hasNextYear: boolean;
  isBusy: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onCarryForward: () => void;
  /** Opens a change: an existing one, or a new one from a day. */
  onChangeSalary: (target: { revision: SalaryRevision | null; from: string }) => void;
  onDeleteRevision: (revision: SalaryRevision) => void;
  onBonus: (bonus: SalaryBonus | null) => void;
  onDeleteBonus: (bonus: SalaryBonus) => void;
};

/** The year of one job as a payslip lists it. A part that is nothing is left out. */
const yearEntries = (year: SalaryFigures): SummaryEntry[] => {
  const taken: [string, number][] = [
    ["Your PF contribution", year.employeePf],
    ["Voluntary PF", year.voluntaryPf],
    ["Income tax (TDS)", year.incomeTax],
    ["Professional tax", year.professionalTax],
    ["Other deductions", year.otherDeductions],
  ];
  const paid: [string, number][] = [
    ["Employer to PF", year.employerPf],
    ["Employer to pension", year.employerPension],
  ];
  return [
    { label: "Salary before deductions", value: formatPaise(year.gross) },
    ...(year.bonus > 0 ? [{ label: "Bonuses", value: formatPaise(year.bonus) }] : []),
    ...taken
      .filter(([, amount]) => amount > 0)
      .map(([label, amount]) => ({
        label,
        value: `- ${formatPaise(amount)}`,
        tone: "danger" as const,
      })),
    { label: "Take-home", value: formatPaise(year.takeHome), testId: "job-take-home" },
    ...paid
      .filter(([, amount]) => amount > 0)
      .map(([label, amount]) => ({
        label,
        value: formatPaise(amount),
        description: "On top of your salary",
      })),
  ];
};

const otherDeducted = (month: SalaryFigures) =>
  month.incomeTax + month.professionalTax + month.otherDeductions;

const JobPanel = ({
  salary,
  hasNextYear,
  isBusy,
  onEdit,
  onDelete,
  onCarryForward,
  onChangeSalary,
  onDeleteRevision,
  onBonus,
  onDeleteBonus,
}: Props) => {
  const { currentFigures: now, year, revisions, bonuses, months } = salary;
  const thisMonth = todayAsMonth();
  const startMonth = salary.startDate.slice(0, 7);
  const steps = [salary.startFigures, ...revisions.map(({ figures }) => figures)];

  /** The change that is in a month already, or a new one from its first day. */
  const openMonth = (month: string) => {
    if (month === startMonth) {
      onEdit();
      return;
    }
    const revision =
      revisions.find(({ effectiveFrom }) => effectiveFrom.startsWith(month)) ?? null;
    onChangeSalary({ revision, from: `${month}-01` });
  };

  return (
    <section
      className={shared.panel}
      aria-label={`Salary from ${salary.employer}`}
      data-testid="salary-job"
    >
      <PanelHead title={salary.employer}>
        <div className={styles.actions}>
          <ActionButton
            size="sm"
            variant="outline"
            disabled={isBusy}
            onClick={onEdit}
            startIcon={<EditOutlinedIcon />}
          >
            Edit
          </ActionButton>
          {!hasNextYear && !salary.endDate && (
            <ActionButton
              size="sm"
              variant="outline"
              disabled={isBusy}
              onClick={onCarryForward}
              startIcon={<ArrowRightIcon />}
            >
              Start {nextFinancialYear(salary.financialYear)}
            </ActionButton>
          )}
          <ActionButton
            size="sm"
            variant="outline"
            disabled={isBusy}
            onClick={onDelete}
            startIcon={<DeleteOutlinedIcon />}
          >
            Delete
          </ActionButton>
        </div>
      </PanelHead>

      <FactGrid
        size="lg"
        facts={[
          {
            label: "Take-home a month",
            value: formatPaise(now.takeHome),
            note: `of ${formatPaise(now.gross)}`,
          },
          {
            label: "PF a month",
            value: formatPaise(
              now.employeePf + now.voluntaryPf + now.employerPf + now.employerPension,
            ),
            note: `${formatPaise(now.employeePf + now.voluntaryPf)} from you`,
          },
          {
            label: "Worked",
            value: `${formatDateOnly(salary.startDate)} to ${
              salary.endDate ? formatDateOnly(salary.endDate) : "now"
            }`,
          },
        ]}
      />
      {salary.notes && <p className={shared.muted}>{salary.notes}</p>}

      <div className={shared.grid2}>
        <SummaryList title={`${salary.financialYear} in full`} entries={yearEntries(year)} />
        <div className={shared.stack}>
          <PanelHead as="h3" title="What the salary is made of" hint="Over the year" />
          <BarList
            label="Parts of the salary over the year"
            items={salary.components.map(({ kind, label, amount }) => ({
              id: `${kind}-${label ?? ""}`,
              label: label ?? SALARY_COMPONENT_LABELS[kind],
              value: amount,
            }))}
            formatValue={(value) => formatPaise(value)}
            showShare
            size="sm"
          />
        </div>
      </div>

      <div className={shared.grid2}>
        <div className={shared.stack}>
          <PanelHead as="h3" title="Changes in the year">
            <ActionButton
              size="sm"
              variant="soft"
              disabled={isBusy}
              onClick={() => {
                // From this month on, when it is one the job can still change in.
                const later = months.map(({ month }) => month).filter((m) => m > startMonth);
                const from = later.includes(thisMonth) ? thisMonth : (later[0] ?? startMonth);
                onChangeSalary({ revision: null, from: `${from}-01` });
              }}
              startIcon={<AddIcon />}
            >
              Change salary
            </ActionButton>
          </PanelHead>
          <EntryList
            testId="salary-changes"
            entries={[
              {
                id: "start",
                title: formatDateOnly(salary.startDate),
                detail: "Salary the year starts with",
                value: formatPaise(salary.startFigures.gross),
                name: "starting salary",
                onEdit,
              },
              ...revisions.map((revision, index) => {
                const before = steps[index].gross;
                return {
                  id: revision.id,
                  title: formatDateOnly(revision.effectiveFrom),
                  detail: (
                    <>
                      <SignedPercent
                        value={
                          before > 0
                            ? ((revision.figures.gross - before) / before) * 100
                            : null
                        }
                      />
                      {revision.note && ` · ${revision.note}`}
                    </>
                  ),
                  value: formatPaise(revision.figures.gross),
                  name: `change of ${formatDateOnly(revision.effectiveFrom)}`,
                  onEdit: () =>
                    onChangeSalary({ revision, from: revision.effectiveFrom }),
                  onDelete: () => onDeleteRevision(revision),
                };
              }),
            ]}
          />
        </div>
        <div className={shared.stack}>
          <PanelHead as="h3" title="Bonuses">
            <ActionButton
              size="sm"
              variant="soft"
              disabled={isBusy}
              onClick={() => onBonus(null)}
              startIcon={<AddIcon />}
            >
              Add bonus
            </ActionButton>
          </PanelHead>
          {bonuses.length === 0 ? (
            <p className={shared.muted}>
              Add every bonus of the year. Each one counts in the month it is paid, and in the
              income tax.
            </p>
          ) : (
            <EntryList
              testId="salary-bonuses"
              entries={bonuses.map((bonus) => ({
                id: bonus.id,
                title: bonus.label ?? BONUS_TYPE_LABELS[bonus.type],
                detail: formatDateOnly(bonus.date),
                value: formatPaise(bonus.amount),
                name: bonus.label ?? BONUS_TYPE_LABELS[bonus.type],
                onEdit: () => onBonus(bonus),
                onDelete: () => onDeleteBonus(bonus),
              }))}
            />
          )}
        </div>
      </div>

      <MoreOptions label="Month by month">
        <p className={shared.muted}>Pick a month to change the salary from it.</p>
        <TableContainer>
          <Table aria-label={`Salary from ${salary.employer}, month by month`}>
            <TableHead>
              <TableRow>
                <TableCell>Month</TableCell>
                <TableCell align="right">Salary</TableCell>
                <TableCell align="right">Bonus</TableCell>
                <TableCell align="right">Your PF</TableCell>
                <TableCell align="right">Other deductions</TableCell>
                <TableCell align="right">Take-home</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {months.map((row) => (
                <TableRow
                  key={row.month}
                  className={row.month > thisMonth ? styles.ahead : undefined}
                >
                  <TableCell as="th" scope="row">
                    {row.gross > 0 ? (
                      <button
                        type="button"
                        className={styles.month}
                        onClick={() => openMonth(row.month)}
                      >
                        {formatMonthOnly(row.month)}
                        {row.hasChange && " (changed)"}
                      </button>
                    ) : (
                      formatMonthOnly(row.month)
                    )}
                  </TableCell>
                  <TableCell align="right">{formatPaise(row.gross)}</TableCell>
                  <TableCell align="right">{formatPaise(row.bonus)}</TableCell>
                  <TableCell align="right">
                    {formatPaise(row.employeePf + row.voluntaryPf)}
                  </TableCell>
                  <TableCell align="right">{formatPaise(otherDeducted(row))}</TableCell>
                  <TableCell align="right">{formatPaise(row.takeHome)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </MoreOptions>
    </section>
  );
};

export default JobPanel;
