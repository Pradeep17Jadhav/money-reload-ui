"use client";

import { ReactNode, Ref, useMemo } from "react";
import { Alert } from "uireload";
import { amountInWords } from "@/helpers/words";
import Section from "@/components/Section/Section";
import SummaryList from "@/components/Summary/SummaryList/SummaryList";
import type { SummaryEntry } from "@/components/Summary/SummaryList/SummaryList";
import AmountBanner from "@/components/Summary/AmountBanner/AmountBanner";
import { getPrintableMonthYear } from "../Common/LoanCalculator/helpers/loan";
import { AmortisationTableFrequency } from "@/types/Loan/LoanTypes";
import { toDecimal } from "@/helpers/numbers";
import ProgressChart, { BarData } from "../Charts/ProgressChart";
import { useCurrency } from "@/contexts/currency";

import { formatTenure } from "@/sdk/finance/loan";
import type { LoanSolveFor } from "@/sdk/finance/loan";
import type { LoanChanges } from "@/sdk/finance/loanChanges";

import styles from "./LoanCalculatorSummary.module.css";

export type LoanCalculatorProps = {
  resultsReady: boolean;
  isValidForm: boolean;
  hasPrepayments: boolean;
  /** True once a month of the schedule has been edited by hand. */
  hasManualChanges?: boolean;
  /** How many months were edited. */
  editedMonths?: number;
  loanAmount: number;
  roi: string;
  totalPaid: number;
  principalPaid: number;
  interestPaid: number;
  prepayments: number;
  prepaymentSavings: number;
  timesMultiplied: number;
  emi: number;
  starts: number;
  ends: number;
  /** Which figure the calculator solved for; decides the headline. */
  solveFor?: LoanSolveFor;
  /** Months the schedule actually runs, prepayments included. */
  tenureMonths?: number;
  /** How the schedule differs from the same loan left alone. */
  changes?: LoanChanges;
  /** A second results panel (the loan chart), laid out beside the summary card. */
  extraPanel?: ReactNode;
  ref?: Ref<HTMLDivElement>;
};

const monthYear = (month: number): string =>
  getPrintableMonthYear(AmortisationTableFrequency.Monthly, month, true);

const LoanCalculatorSummary = ({
  resultsReady,
  isValidForm,
  hasPrepayments,
  hasManualChanges = false,
  editedMonths = 0,
  loanAmount,
  roi,
  totalPaid,
  principalPaid,
  interestPaid,
  prepaymentSavings,
  prepayments,
  timesMultiplied,
  emi,
  starts,
  ends,
  solveFor = "emi",
  tenureMonths = 0,
  changes,
  extraPanel,
  ref,
}: LoanCalculatorProps) => {
  const { formatAmount, currency } = useCurrency();
  const showResults = resultsReady && isValidForm;

  const barsData: BarData[] = useMemo(
    () => [
      {
        // Principal repaid through EMIs. Prepayments are the rest of the principal, shown as
        // their own segment — stacking the full loan amount *and* the prepayments counted the
        // prepaid principal twice, so the bar overstated the total repayment.
        label: "Principal",
        fill: "var(--chart-2)",
        value: principalPaid,
      },
      {
        label: "Prepayments",
        fill: "var(--chart-1)",
        value: prepayments,
      },
      {
        label: "Interest",
        fill: "var(--chart-3)",
        value: interestPaid,
      },
    ],
    [interestPaid, principalPaid, prepayments],
  );

  const emiChange = changes?.emi;
  const isEmiChanged = !!emiChange && emiChange.since !== null;
  const currentEmi = isEmiChanged ? emiChange.current : emi;
  const emiSince = isEmiChanged ? monthYear(emiChange.since!) : "";
  const isRateChanged = changes?.rate.since != null;
  const neverCloses = !!changes?.unpaidBalance;
  const hasChanges = hasPrepayments || hasManualChanges;

  const loanEnds =
    showResults && ends && !neverCloses
      ? [{ label: "Last EMI", value: monthYear(ends) }]
      : [];

  const headline =
    solveFor === "rate" ? (
      <AmountBanner
        ref={ref}
        prefix="Interest rate"
        display={showResults ? `${roi}%` : "—"}
        caption={`per year, for an EMI of ${formatAmount(emi)}`}
        stats={loanEnds}
      />
    ) : solveFor === "tenure" ? (
      <AmountBanner
        ref={ref}
        prefix="Loan tenure"
        display={showResults && tenureMonths ? formatTenure(tenureMonths) : "—"}
        caption={
          !showResults
            ? undefined
            : isEmiChanged
              ? `${tenureMonths} monthly EMIs, ${formatAmount(currentEmi)} from ${emiSince}`
              : `${tenureMonths} monthly EMIs of up to ${formatAmount(emi)}`
        }
        stats={loanEnds}
      />
    ) : (
      <AmountBanner
        ref={ref}
        amount={currentEmi}
        prefix={
          showResults && isEmiChanged
            ? `Monthly EMI from ${emiSince}`
            : "Monthly EMI"
        }
        previousAmount={
          showResults && isEmiChanged ? emiChange.original : undefined
        }
        previousLabel="Original EMI"
        stats={
          showResults
            ? [
                {
                  label: "Total interest",
                  value: formatAmount(interestPaid, 0),
                },
                { label: "Total repayment", value: formatAmount(totalPaid, 0) },
                ...loanEnds,
              ]
            : undefined
        }
      />
    );

  const loanDetails: SummaryEntry[] = showResults
    ? [
        { label: "Loan Amount", value: formatAmount(loanAmount) },
        { label: "Rate of Interest", value: `${roi}%` },
        ...(solveFor !== "emi" || isEmiChanged
          ? [
              {
                label: isEmiChanged ? "Original EMI" : "Monthly EMI",
                value: formatAmount(emi),
              },
            ]
          : []),
        {
          label: "Tenure",
          value: formatTenure(changes?.originalMonths ?? tenureMonths),
        },
        { label: "Start Date", value: monthYear(starts) },
        {
          label: "End Date",
          value: monthYear(changes?.originalEnd ?? ends),
        },
      ]
    : [];

  const repaymentDetails: SummaryEntry[] = [
    {
      label: "Total Prepayments",
      value: formatAmount(prepayments),
      tooltip: amountInWords(prepayments, currency),
    },
    {
      label: "Principal Payable",
      value: formatAmount(resultsReady ? principalPaid : 0),
      tooltip: amountInWords(principalPaid, currency),
    },
    {
      label: "Interest Payable",
      value: formatAmount(interestPaid),
      tone: interestPaid ? "danger" : undefined,
      tooltip: amountInWords(interestPaid, currency),
    },
    {
      label: "Total Repayment",
      value: formatAmount(totalPaid),
      tooltip: amountInWords(totalPaid, currency),
    },
    { label: "Loan Amount Multiplied By", value: `${timesMultiplied} times` },
  ];

  /** What the prepayments and the edited months did to the loan, against leaving it alone. */
  const changeDetails: SummaryEntry[] = [];
  if (showResults && hasChanges && changes) {
    if (isEmiChanged) {
      changeDetails.push({
        label: "Latest EMI",
        description: `From ${emiSince}`,
        value: formatAmount(currentEmi),
      });
    }
    if (isRateChanged) {
      changeDetails.push({
        label: "Latest Interest Rate",
        description: `From ${monthYear(changes.rate.since!)}`,
        value: `${changes.rate.current}%`,
      });
    }
    if (changes.prepaymentCount > 0) {
      changeDetails.push({
        label: "Months with a Prepayment",
        value: String(changes.prepaymentCount),
      });
    }
    if (changes.disbursed > 0) {
      changeDetails.push({
        label: "Additional Disbursements",
        value: formatAmount(changes.disbursed),
      });
    }
    if (hasManualChanges) {
      changeDetails.push({
        label: "Months Edited by Hand",
        value: String(editedMonths),
      });
    }
    // Neither means anything for a loan that is still owed when the schedule stops.
    if (!neverCloses) {
      const monthsSaved = changes.originalMonths - changes.actualMonths;
      changeDetails.push(
        {
          label: "New Tenure",
          value: formatTenure(changes.actualMonths),
          description:
            monthsSaved === 0
              ? "Same as planned"
              : `${formatTenure(Math.abs(monthsSaved))} ${monthsSaved > 0 ? "shorter" : "longer"}`,
        },
        { label: "New End Date", value: monthYear(ends) },
      );
      const saved =
        hasPrepayments && !changes.disbursed
          ? prepaymentSavings
          : changes.interestSaved;
      if (Math.round(saved) !== 0) {
        changeDetails.push({
          label: saved > 0 ? "Interest Saved" : "Extra Interest",
          value: formatAmount(Math.abs(saved)),
          tone: saved > 0 ? "success" : "danger",
          tooltip: amountInWords(toDecimal(Math.abs(saved), 0), currency),
        });
      }
    }
  }

  return (
    <div className={styles.container}>
      {headline}
      {showResults && neverCloses && (
        <Alert tone="warning" title="This loan is not paid off">
          {`The latest EMI does not cover the monthly interest, so ${formatAmount(
            changes.unpaidBalance,
          )} is still owed when the schedule ends.`}
        </Alert>
      )}
      <div className={styles.panels}>
        <Section
          title="Summary of Loan"
          autoHeight
          className={styles.summaryCard}
        >
          <ProgressChart
            show={showResults}
            id="loanCalculator"
            barsData={barsData}
            centerLabel="Total paid"
          />
          <div className={styles.blocks}>
            {changeDetails.length > 0 && (
              <div className={styles.changes} data-testid="loan-changes">
                <SummaryList
                  title="After your changes"
                  entries={changeDetails}
                />
              </div>
            )}
            {loanDetails.length > 0 && (
              <SummaryList
                title={hasChanges ? "Original loan" : "Loan Details"}
                entries={loanDetails}
              />
            )}
            <SummaryList title="Repayment Details" entries={repaymentDetails} />
          </div>
        </Section>
        {extraPanel}
      </div>
    </div>
  );
};

export default LoanCalculatorSummary;
