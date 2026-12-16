"use client";

import { Ref, useMemo } from "react";
import Section from "@/components/Section/Section";
import SummaryBlock from "@/components/Summary/SummaryBlock/SummaryBlock";
import SummaryItem from "@/components/Summary/SummaryItem/SummaryItem";
import AmountBanner from "@/components/Summary/AmountBanner/AmountBanner";
import ProgressChart, { BarData } from "@/components/Charts/ProgressChart";
import { useCurrency } from "@/contexts/currency";

import styles from "./ReturnsSummary.module.css";

export type SummaryLine = {
  label: string;
  /** Already formatted for display. */
  value: string;
};

type Props = {
  /** Unique per calculator, for the chart. */
  id: string;
  resultsReady: boolean;
  isValidForm: boolean;
  maturityValue: number;
  /** What went in, in total. */
  invested: number;
  investedLabel: string;
  /** What it earned. */
  returns: number;
  returnsLabel: string;
  timesMultiplied: number;
  /** The inputs, restated: monthly amount, step-up and so on. */
  investmentLines: SummaryLine[];
  ref?: Ref<HTMLDivElement>;
};

/**
 * The result panel shared by the SIP, lumpsum, FD and RD calculators: the maturity value
 * as the headline, then how it splits between money paid in and money earned.
 */
const ReturnsSummary = ({
  id,
  resultsReady,
  isValidForm,
  maturityValue,
  invested,
  investedLabel,
  returns,
  returnsLabel,
  timesMultiplied,
  investmentLines,
  ref,
}: Props) => {
  const { formatAmount } = useCurrency();
  const showResults = resultsReady && isValidForm;

  const barsData: BarData[] = useMemo(
    () => [
      { label: investedLabel, fill: "var(--chart-2)", value: invested },
      { label: returnsLabel, fill: "var(--chart-1)", value: returns },
    ],
    [invested, investedLabel, returns, returnsLabel],
  );

  return (
    <div className={styles.container}>
      <AmountBanner
        ref={ref}
        amount={maturityValue}
        prefix="Maturity amount"
        stats={
          showResults
            ? [
                { label: investedLabel, value: formatAmount(invested, 0) },
                { label: returnsLabel, value: formatAmount(returns, 0) },
              ]
            : undefined
        }
      />
      <Section title="Summary of Returns" autoHeight>
        <ProgressChart
          show={showResults}
          id={id}
          barsData={barsData}
          centerLabel="Maturity"
        />
        <div className={styles.blocks}>
          <SummaryBlock title="Investment Details">
            {investmentLines.map((line) => (
              <SummaryItem
                key={line.label}
                left={line.label}
                right={line.value}
              />
            ))}
          </SummaryBlock>
          {showResults && (
            <SummaryBlock title="Profit Details">
              <SummaryItem
                left={`Total ${returnsLabel}`}
                right={formatAmount(returns)}
                profit={returns > 0}
              />
              <SummaryItem
                left="Investment Multiplied"
                right={`${timesMultiplied} times`}
              />
            </SummaryBlock>
          )}
        </div>
      </Section>
    </div>
  );
};

export default ReturnsSummary;
