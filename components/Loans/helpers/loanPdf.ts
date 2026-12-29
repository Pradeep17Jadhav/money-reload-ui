import dayjs from "dayjs";
import { generatePDF } from "@/components/Common/LoanCalculator/helpers/pdfGenerator";
import { buildSchedule } from "@/components/Loans/helpers/loanProjection";
import { summariseLoanChanges } from "@/components/Loans/helpers/loanInsights";
import {
  AmortisationTableFrequency,
} from "@/types/Loan/LoanTypes";
import type { LoanData } from "@/types/Loan/LoanTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";
import type { LoanChangeSummary } from "@/components/Loans/helpers/loanInsights";

/** `YYYY-MM` written as "Mar 2026", as the document reads it. */
const monthLabel = (month: string) => dayjs(`${month}-01`).format("MMM YYYY");

/**
 * The change summary as rows for the PDF's loan details.
 *
 * The amortisation table shows each month's rate, but not the instalment or the prepayments in
 * words, so the changes are written out here as well. Amounts are rupees, as `formatAmount` takes
 * them. Empty for a loan left on its original terms.
 */
export const changeDetailRows = (
  summary: LoanChangeSummary,
  formatAmount: (rupees: number) => string,
): [string, string][] => {
  if (!summary.hasChanges) {
    return [];
  }

  const rows: [string, string][] = [];

  for (const change of summary.rateChanges) {
    rows.push([
      "Rate change",
      `${change.from}% to ${change.to}% from ${monthLabel(change.month)}`,
    ]);
  }

  for (const change of summary.emiChanges) {
    rows.push([
      "EMI change",
      `${formatAmount(change.from / 100)} to ${formatAmount(change.to / 100)} from ${monthLabel(change.month)}`,
    ]);
  }

  if (summary.prepayments.count > 0) {
    rows.push([
      "Prepayments",
      `${summary.prepayments.count} month${summary.prepayments.count === 1 ? "" : "s"}, ${formatAmount(summary.prepayments.total / 100)} in total`,
    ]);
  }

  if (summary.disbursed > 0) {
    rows.push(["Extra disbursed", formatAmount(summary.disbursed / 100)]);
  }

  rows.push([
    "Interest effect",
    summary.interestSaved >= 0
      ? `Saves ${formatAmount(summary.interestSaved / 100)} of interest`
      : `Costs ${formatAmount(-summary.interestSaved / 100)} more interest`,
  ]);

  return rows;
};

/** A title made safe to use in a file name: lower case, words joined by dashes. */
const fileNameFor = (title: string): string => {
  const words = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `${words || "loan"}-amortisation.pdf`;
};

/**
 * Saves the amortisation of one loan as a PDF, read from its saved scenario.
 *
 * The scenario is scheduled by the same helpers the calculator uses, with its rate changes,
 * prepayments and EMI changes in place, so the table in the PDF is the one on the calculator.
 * Nothing is written anywhere: this only reads the scenario and saves a file.
 *
 * Throws when the scenario cannot be scheduled, so the caller can say so.
 */
export const downloadLoanAmortisation = async (
  scenario: SavedLoanCalculation,
  title: string,
  formatAmount: (rupees: number, decimals?: number) => string,
  frequency: AmortisationTableFrequency = AmortisationTableFrequency.Monthly,
): Promise<void> => {
  const built = buildSchedule(scenario);

  if (built === null) {
    throw new Error("This loan has no schedule to print.");
  }

  const { draft, schedule } = built;
  const summary = summariseLoanChanges(scenario);
  const hasChanges = summary?.hasChanges ?? false;
  const tenureMonths = draft.tenure.years * 12 + draft.tenure.months;

  const loanData: LoanData = {
    loanAmount: draft.loanAmount,
    rateOfInterest: Number(draft.roi) || 0,
    tenureMonths,
    tenureWithPrepaymentMonths: schedule.monthlyRows.length,
    emi: schedule.baseEmi,
    monthYear: Number(draft.startMonth.format("YYYYMM")),
    // Edited or prepaid loans print with the columns for them, as the calculator does.
    hasPrepayments: hasChanges || draft.prepayments.length > 0 || Object.keys(draft.overrides).length > 0,
    totalPrepayments: schedule.totals.totalPrepayments,
    totalPrincipalPaid: schedule.totals.principalPaid,
    totalInterestPaid: schedule.totals.interestPaid,
  };

  const rows =
    frequency === AmortisationTableFrequency.Yearly
      ? schedule.yearlyRows
      : schedule.monthlyRows;

  await generatePDF(rows, loanData, frequency, formatAmount, {
    fileName: fileNameFor(title),
    details: summary ? changeDetailRows(summary, (rupees) => formatAmount(rupees)) : [],
  });
};
