import type { Salary, SalaryStructure } from "@/types/SalaryTypes";

/**
 * The few salary figures a form shows while it is filled in. Everything saved is worked out by
 * the server (`services/salary` there), which also splits the employer's share.
 *
 * Money is in one unit throughout, paise in this app. Dates are `YYYY-MM-DD`, and a financial
 * year is "2026-27", from 1 April to 31 March.
 */

/** What an employee pays into PF: 12% of basic pay and dearness allowance. */
export const PF_PERCENT = 12;

export const financialYearName = (startYear: number): string =>
  `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;

/** The financial year a day falls in. */
export const financialYearOf = (day: string): string => {
  const year = Number(day.slice(0, 4));
  return financialYearName(Number(day.slice(5, 7)) >= 4 ? year : year - 1);
};

export const financialYearRange = (financialYear: string): { from: string; to: string } => {
  const year = Number(financialYear.slice(0, 4));
  return { from: `${year}-04-01`, to: `${year + 1}-03-31` };
};

export const nextFinancialYear = (financialYear: string): string =>
  financialYearName(Number(financialYear.slice(0, 4)) + 1);

const sum = (lines: readonly { amount: number }[]) =>
  lines.reduce((total, { amount }) => total + amount, 0);

/** 12% of basic pay and dearness allowance, to the rupee (100 of the unit), as PF is paid. */
export const usualEmployeePf = (earnings: SalaryStructure["earnings"]): number => {
  const wage = sum(
    earnings.filter(({ kind }) => kind === "basic" || kind === "dearness_allowance"),
  );
  return Math.round((wage * PF_PERCENT) / 100 / 100) * 100;
};

/** A full month: what is earned, what is taken off, and what reaches the bank. */
export const monthTotals = (
  structure: Pick<SalaryStructure, "earnings" | "deductions" | "employeePf" | "voluntaryPf">,
): { gross: number; deducted: number; takeHome: number } => {
  const gross = sum(structure.earnings);
  const deducted = sum(structure.deductions) + structure.employeePf + structure.voluntaryPf;
  return { gross, deducted, takeHome: gross - deducted };
};

/** The pay in force on a day. */
export const structureOn = (
  salary: Pick<Salary, "structure" | "revisions">,
  day: string,
): SalaryStructure =>
  [...salary.revisions]
    .filter(({ effectiveFrom }) => effectiveFrom <= day)
    .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom))[0]?.structure ??
  salary.structure;
