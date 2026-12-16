"use client";

import { ReactNode, Ref, useMemo } from "react";
import { amountInWords } from "@/helpers/words";
import Section from "@/components/Section/Section";
import SummaryBlock from "@/components/Summary/SummaryBlock/SummaryBlock";
import SummaryItem from "@/components/Summary/SummaryItem/SummaryItem";
import AmountBanner from "@/components/Summary/AmountBanner/AmountBanner";
import { getPrintableMonthYear } from "../Common/LoanCalculator/helpers/loan";
import { AmortisationTableFrequency } from "@/types/Loan/LoanTypes";
import { toDecimal } from "@/helpers/numbers";
import ProgressChart, { BarData } from "../Charts/ProgressChart";
import { useCurrency } from "@/contexts/currency";

import { formatTenure } from "@/sdk/finance/loan";
import type { LoanSolveFor } from "@/sdk/finance/loan";

import styles from "./LoanCalculatorSummary.module.css";

export type LoanCalculatorProps = {
  resultsReady: boolean;
  isValidForm: boolean;
  hasPrepayments: boolean;
  /** True once a month of the schedule has been edited by hand. */
  hasManualChanges?: boolean;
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
  /** A second results panel (the loan chart), laid out beside the summary card. */
  extraPanel?: ReactNode;
  ref?: Ref<HTMLDivElement>;
};

const LoanCalculatorSummary = ({
  resultsReady,
  isValidForm,
  hasPrepayments,
  hasManualChanges = false,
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

  const headline =
    solveFor === "rate" ? (
      <div className={styles.solvedHeadline} ref={ref} aria-live="polite">
        <span className={styles.solvedLabel}>Interest rate</span>
        <span className={styles.solvedValue}>
          {showResults ? `${roi}%` : "—"}
        </span>
        <span className={styles.solvedCaption}>
          per year, for an EMI of {formatAmount(emi)}
        </span>
      </div>
    ) : solveFor === "tenure" ? (
      <div className={styles.solvedHeadline} ref={ref} aria-live="polite">
        <span className={styles.solvedLabel}>Loan tenure</span>
        <span className={styles.solvedValue}>
          {showResults && tenureMonths ? formatTenure(tenureMonths) : "—"}
        </span>
        <span className={styles.solvedCaption}>
          {showResults
            ? `${tenureMonths} monthly EMIs of up to ${formatAmount(emi)}`
            : ""}
        </span>
      </div>
    ) : (
      <AmountBanner
        ref={ref}
        amount={emi}
        prefix="Monthly EMI"
        stats={
          showResults
            ? [
                {
                  label: "Total interest",
                  value: formatAmount(interestPaid, 0),
                },
                { label: "Total repayment", value: formatAmount(totalPaid, 0) },
              ]
            : undefined
        }
      />
    );

  return (
    <div className={styles.container}>
      {headline}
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
            {showResults && (
              <SummaryBlock title="Loan Details">
                <SummaryItem
                  left="Loan Amount"
                  right={formatAmount(resultsReady ? loanAmount : 0)}
                />
                <SummaryItem left="Rate of Interest" right={`${roi}%`} />
                {solveFor !== "emi" && (
                  <SummaryItem left="Monthly EMI" right={formatAmount(emi)} />
                )}
                <SummaryItem
                  left="Start Date"
                  right={getPrintableMonthYear(
                    AmortisationTableFrequency.Monthly,
                    starts,
                    true,
                  )}
                />
                <SummaryItem
                  left="End Date"
                  right={getPrintableMonthYear(
                    AmortisationTableFrequency.Monthly,
                    ends,
                    true,
                  )}
                />
              </SummaryBlock>
            )}
            <SummaryBlock title="Repayment Details">
              <SummaryItem
                left="Total Prepayments"
                right={formatAmount(prepayments)}
                tooltip={amountInWords(prepayments, currency)}
              />
              <SummaryItem
                left="Principal Payable"
                right={formatAmount(resultsReady ? principalPaid : 0)}
                tooltip={amountInWords(principalPaid, currency)}
              />
              <SummaryItem
                left="Interest Payable"
                right={formatAmount(interestPaid)}
                loss={!!interestPaid}
                tooltip={amountInWords(interestPaid, currency)}
              />
              <SummaryItem
                left="Total Repayment"
                right={formatAmount(totalPaid)}
                tooltip={amountInWords(totalPaid, currency)}
              />
              <SummaryItem
                left="Loan Amount Multiplied By"
                right={`${timesMultiplied} times`}
              />
              {hasPrepayments && (
                <SummaryItem
                  left="Savings with Prepayments"
                  right={formatAmount(prepaymentSavings)}
                  profit
                  tooltip={amountInWords(
                    toDecimal(prepaymentSavings, 0),
                    currency,
                  )}
                />
              )}
              {hasManualChanges && (
                <SummaryItem
                  left="Schedule changed by hand"
                  right="Included above"
                  tooltip="Totals include the months you edited."
                />
              )}
            </SummaryBlock>
          </div>
        </Section>
        {extraPanel}
      </div>
    </div>
  );
};

export default LoanCalculatorSummary;
