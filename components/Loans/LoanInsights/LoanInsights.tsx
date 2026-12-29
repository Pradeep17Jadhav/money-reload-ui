"use client";

import { useMemo } from "react";
import { summariseLoanChanges } from "@/components/Loans/helpers/loanInsights";
import type { ResolvedLoan } from "@/components/Loans/useImportedLoanFigures";
import { isImportedLoan } from "@/components/Loans/useImportedLoanFigures";
import LoanCharts from "@/components/Loans/LoanInsights/LoanCharts";
import LoanChangeCard from "@/components/Loans/LoanInsights/LoanChangeCard";
import type { Loan } from "@/types/FinanceTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";

import styles from "./LoanInsights.module.css";

type Props = {
  /** The loans on the page, as the table shows them. */
  loans: Loan[];
  figuresFor: (loan: Loan) => ResolvedLoan;
  calculationFor: (loan: Loan) => SavedLoanCalculation | null;
  isResolving: boolean;
  onOpenCalculator: (loan: Loan) => void;
  /** The scenario a loan's schedule is read from, or `null` when it has none to print. */
  scenarioFor: (loan: Loan) => SavedLoanCalculation | null;
  /** Saves a loan's amortisation as a PDF. */
  onDownloadPdf: (loan: Loan) => Promise<void>;
};

/**
 * What the loans on the page look like as a whole, and what has changed in each of them.
 *
 * Shown above the table, which stays the place to add, edit and filter. Nothing here is typed in:
 * every figure is read from the record or from the saved calculation behind it, through the same
 * helpers the calculator uses. With no loans on the page there is nothing to say, so nothing is shown.
 */
const LoanInsights = ({
  loans,
  figuresFor,
  calculationFor,
  isResolving,
  onOpenCalculator,
  scenarioFor,
  onDownloadPdf,
}: Props) => {
  // The calculations the page holds, in one list for the charts.
  const calculations = useMemo(
    () =>
      loans
        .map((loan) => calculationFor(loan))
        .filter((calculation): calculation is SavedLoanCalculation => calculation !== null),
    [calculationFor, loans],
  );

  // Each loan's changes are read once per calculation, not once per render of a card.
  const summaries = useMemo(
    () =>
      new Map(
        loans.map((loan) => {
          const calculation = calculationFor(loan);

          return [loan.id, calculation === null ? null : summariseLoanChanges(calculation)] as const;
        }),
      ),
    [calculationFor, loans],
  );

  if (loans.length === 0) {
    return null;
  }

  return (
    <section className={styles.insights} aria-label="Loan overview" data-testid="loan-insights">
      <div className={styles.heading}>
        <h2 className={styles.sectionTitle}>Overview</h2>
        <p className={styles.muted}>The loans on this page, as one picture.</p>
      </div>

      <LoanCharts
        loans={loans}
        figuresFor={figuresFor}
        calculations={calculations}
        isResolving={isResolving}
      />

      <section className={styles.changes} aria-labelledby="loan-changes-title">
        <div className={styles.heading}>
          <h2 id="loan-changes-title" className={styles.sectionTitle}>
            Changes to each loan
          </h2>
          <p className={styles.muted}>
            Rate, EMI and prepayment changes from the original terms, and what they do to the interest
            and the tenure.
          </p>
        </div>

        <ul className={styles.cards}>
          {loans.map((loan) => (
            <li key={loan.id}>
              <LoanChangeCard
                loan={loan}
                summary={summaries.get(loan.id) ?? null}
                isImported={isImportedLoan(loan)}
                canDownload={scenarioFor(loan) !== null}
                onOpenCalculator={onOpenCalculator}
                onDownloadPdf={onDownloadPdf}
              />
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
};

export default LoanInsights;
