"use client";

import { useMemo } from "react";
import { BarChart } from "uireload/components/bar-chart";
import { LineChart } from "uireload/components/line-chart";
import { PieChart } from "uireload/components/pie-chart";
import { Spinner } from "@/components/Elements";
import { compactNumber } from "@/components/Calculator/Growth/chartFormat";
import { formatPaise } from "@/helpers/money";
import {
  outstandingBalanceSeries,
  principalAndInterest,
} from "@/components/Loans/helpers/loanInsights";
import type { ResolvedLoan } from "@/components/Loans/useImportedLoanFigures";
import type { Loan } from "@/types/FinanceTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";

import styles from "./LoanInsights.module.css";

type Props = {
  /** The loans on the page, as the table shows them. */
  loans: Loan[];
  figuresFor: (loan: Loan) => ResolvedLoan;
  /** The saved calculations behind the imported loans on the page. */
  calculations: SavedLoanCalculation[];
  /** True while those calculations are still being read. */
  isResolving: boolean;
};

/*
 * Money reaches the charts in integer paise, as the rest of the loans screen. A chart's value
 * axis is read in rupees, so it is shortened there; every figure a reader can hover over is
 * written out in full.
 */
const formatMoney = (paise: number, place: string) =>
  place === "axis" ? compactNumber(paise / 100) : formatPaise(paise);

/** What a chart says while it has nothing to draw: still reading, or nothing to read from. */
const ChartNote = ({ isResolving }: { isResolving: boolean }) =>
  isResolving ? (
    <p className={styles.note} role="status">
      <Spinner size={14} /> Reading the saved calculations
    </p>
  ) : (
    <p className={styles.note}>
      This chart reads the saved calculation behind a loan. Import a loan from a saved calculation to
      see it here.
    </p>
  );

/**
 * The three charts above the loans list.
 *
 * Balance and the principal split need a saved calculation to be drawn from: a loan recorded by
 * hand has no schedule, so those two say so rather than drawing a figure they cannot read. The
 * EMI chart works from the record for every loan, so it covers the whole page.
 */
const LoanCharts = ({ loans, figuresFor, calculations, isResolving }: Props) => {
  const balance = useMemo(() => outstandingBalanceSeries(calculations), [calculations]);
  const split = useMemo(() => principalAndInterest(calculations), [calculations]);
  const total = split.principal + split.interest;

  const emiByLoan = useMemo(
    () =>
      loans
        .map((loan) => ({ label: loan.title, value: figuresFor(loan).emiAmount ?? 0 }))
        .filter((item) => item.value > 0),
    [figuresFor, loans],
  );

  const balanceSeries = useMemo(
    () => [
      {
        label: "Balance still owed",
        type: "area" as const,
        color: "var(--chart-1)",
        values: balance.balances,
      },
    ],
    [balance.balances],
  );

  const splitItems = useMemo(
    () => [
      { label: "Principal", value: split.principal, color: "var(--chart-1)" },
      { label: "Interest", value: split.interest, color: "var(--chart-3)" },
    ],
    [split.interest, split.principal],
  );

  const emiLabels = useMemo(() => emiByLoan.map((item) => item.label), [emiByLoan]);

  const emiSeries = useMemo(
    () => [
      {
        label: "Monthly EMI",
        color: "var(--chart-2)",
        values: emiByLoan.map((item) => item.value),
      },
    ],
    [emiByLoan],
  );

  const hasSchedules = balance.months.length > 0;

  return (
    <div className={styles.charts}>
      <figure className={`${styles.chartCard} ${styles.wide}`} data-testid="loan-chart-balance">
        <figcaption className={styles.chartTitle}>Balance still owed</figcaption>
        <p className={styles.chartHint}>
          What is left to repay across the loans with a saved calculation, month by month.
        </p>
        {hasSchedules ? (
          <LineChart
            label="Balance still owed across the loans, month by month"
            labels={balance.months}
            series={balanceSeries}
            legend="none"
            min={0}
            height={240}
            valueTitle="Balance"
            formatValue={formatMoney}
          />
        ) : (
          <ChartNote isResolving={isResolving} />
        )}
      </figure>

      <figure className={styles.chartCard} data-testid="loan-chart-split">
        <figcaption className={styles.chartTitle}>Principal and interest</figcaption>
        <p className={styles.chartHint}>
          What the saved loans cost over their lives, with prepayments counted as principal.
        </p>
        {total > 0 ? (
          <PieChart
            label="Principal and interest paid over the lives of the loans"
            items={splitItems}
            type="donut"
            size={180}
            legend="bottom"
            center={<span className={styles.centerTotal}>{formatPaise(total)}</span>}
            formatValue={(value, share) => `${formatPaise(value)} (${Math.round(share * 100)}%)`}
          />
        ) : (
          <ChartNote isResolving={isResolving} />
        )}
      </figure>

      <figure className={`${styles.chartCard} ${styles.wide}`} data-testid="loan-chart-emi">
        <figcaption className={styles.chartTitle}>Monthly EMI by loan</figcaption>
        <p className={styles.chartHint}>
          What each loan takes from you every month, from its current instalment.
        </p>
        {emiByLoan.length > 0 ? (
          <BarChart
            label="Monthly EMI by loan"
            labels={emiLabels}
            series={emiSeries}
            orientation="horizontal"
            legend="none"
            height={Math.max(160, emiByLoan.length * 44)}
            formatValue={formatMoney}
          />
        ) : (
          <p className={styles.note}>No loan on this page has an EMI to chart.</p>
        )}
      </figure>
    </div>
  );
};

export default LoanCharts;
